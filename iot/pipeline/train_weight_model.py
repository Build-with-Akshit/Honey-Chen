"""
🐝 HoneyChain Weight Scale GRU Neural Network Training (Phase 2.2)
------------------------------------------------------------------
Trains a PyTorch GRU model on German BOB hive scale continuous load-cell sequences:
- Input: 16-step historical sequence of 4 features:
  [weight_norm, delta_norm, sin_hour, cos_hour]
- Output: 1-dimensional continuous mass forecast [next_weight_norm]
- Architecture: 2-layer GRU (hidden_size=32) + Linear projection head.
- Training: Strict colony hold-out validation with early stopping.
- Baseline benchmark: Evaluated against Persistence Baseline (W_{t+1} = W_t).

Outputs:
- iot/models/weight_gru.pt (PyTorch state dict)
- iot/models/weight_model_card.json (Empirical performance benchmarks)
"""

import os
import sys
import json
import math
import time
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import TensorDataset, DataLoader

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROCESSED_DIR = os.path.join(BASE_DIR, "data", "processed")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


class WeightGRU(nn.Module):
    def __init__(self, input_size=4, hidden_size=32, num_layers=2, output_size=1):
        super(WeightGRU, self).__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        self.gru = nn.GRU(
            input_size=input_size,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            dropout=0.05 if num_layers > 1 else 0.0
        )
        self.fc = nn.Sequential(
            nn.Linear(hidden_size, 16),
            nn.GELU(),
            nn.Linear(16, output_size)
        )

    def forward(self, x):
        # Residual delta forecast: x[:, -1, 0:1] is the last observed weight_norm
        out, _ = self.gru(x)
        delta = self.fc(out[:, -1, :])
        return x[:, -1, 0:1] + delta


def train_weight_model():
    print("=" * 80)
    print("🐝 TRAINING WEIGHT LOAD-CELL GRU MODEL (GERMAN BOB SCALE TELEMETRY)")
    print("=" * 80)

    dataset_path = os.path.join(PROCESSED_DIR, "train_weight_dataset.npz")
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Weight training dataset not found: {dataset_path}. Run 05_create_training_sets.py first.")

    print(f"📁 Loading {dataset_path}...")
    data = np.load(dataset_path)
    X_train, y_train = data["X_train"], data["y_train"]
    X_val, y_val = data["X_val"], data["y_val"]

    print(f"   Train: {X_train.shape} -> {y_train.shape}")
    print(f"   Val:   {X_val.shape} -> {y_val.shape}")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"   Execution device: {device}")

    # Convert to PyTorch tensors
    train_dataset = TensorDataset(torch.from_numpy(X_train), torch.from_numpy(y_train))
    val_dataset = TensorDataset(torch.from_numpy(X_val), torch.from_numpy(y_val))

    batch_size = 128
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=256, shuffle=False)

    val_x_tensor = torch.from_numpy(X_val).to(device)
    val_y_tensor = torch.from_numpy(y_val).to(device)

    model = WeightGRU(input_size=4, hidden_size=32, num_layers=2, output_size=1).to(device)
    criterion = nn.MSELoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=0.001, weight_decay=1e-5)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=2)

    epochs = 12
    best_val_loss = float("inf")
    best_weights_path = os.path.join(MODELS_DIR, "weight_gru.pt")

    # Baseline persistence calculation on validation set
    persist_preds = X_val[:, -1, 0:1]
    persist_mse = float(np.mean((persist_preds - y_val) ** 2))
    print(f"\n📊 Persistence Baseline Val MSE: {persist_mse:.8f}")

    start_time = time.time()
    for epoch in range(1, epochs + 1):
        model.train()
        train_losses = []
        for batch_x, batch_y in train_loader:
            batch_x, batch_y = batch_x.to(device), batch_y.to(device)
            optimizer.zero_grad()
            preds = model(batch_x)
            loss = criterion(preds, batch_y)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=2.0)
            optimizer.step()
            train_losses.append(loss.item())

        model.eval()
        with torch.no_grad():
            val_loss = float(criterion(model(val_x_tensor), val_y_tensor).item())

        train_loss = float(np.mean(train_losses))
        scheduler.step(val_loss)

        improved = ""
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save(model.state_dict(), best_weights_path)
            improved = " ⭐ (Best model saved)"

        print(f"   Epoch {epoch:02d}/{epochs:02d} | Train MSE: {train_loss:.8f} | Val MSE: {val_loss:.8f}{improved}", flush=True)

    elapsed = round(time.time() - start_time, 1)
    print(f"\n✅ Training complete in {elapsed}s. Best Val MSE: {best_val_loss:.8f} vs Baseline: {persist_mse:.8f}", flush=True)

    # Load best weights for detailed real-world kg evaluation
    model.load_state_dict(torch.load(best_weights_path, map_location=device))
    model.eval()

    with open(os.path.join(MODELS_DIR, "weight_scaler.json"), "r", encoding="utf-8") as f:
        scaler = json.load(f)

    w_min, w_max = scaler["weight_kg"]["min"], scaler["weight_kg"]["max"]

    with torch.no_grad():
        val_preds_norm = model(torch.from_numpy(X_val).to(device)).cpu().numpy()

    true_weight = y_val[:, 0] * (w_max - w_min) + w_min
    pred_weight = val_preds_norm[:, 0] * (w_max - w_min) + w_min
    persist_true_w = X_val[:, -1, 0] * (w_max - w_min) + w_min

    weight_rmse = float(np.sqrt(np.mean((true_weight - pred_weight) ** 2)))
    weight_mae = float(np.mean(np.abs(true_weight - pred_weight)))
    persist_weight_rmse = float(np.sqrt(np.mean((true_weight - persist_true_w) ** 2)))
    persist_weight_mae = float(np.mean(np.abs(true_weight - persist_true_w)))

    beats_persistence = bool(best_val_loss < persist_mse)

    model_card = {
        "model_architecture": "PyTorch 2-Layer Residual GRU (input=4, hidden=32, output=1)",
        "weights_file": "weight_gru.pt",
        "scaler_file": "weight_scaler.json",
        "training_sequences_count": len(X_train),
        "validation_sequences_count": len(X_val),
        "load_cell_hardware_spec": "Single 40kg Bosche H40A (18.0 - 42.0 kg valid scale range)",
        "evaluation_metrics": {
            "weight_rmse_kg": round(weight_rmse, 4),
            "weight_mae_kg": round(weight_mae, 4),
            "persistence_baseline_rmse_kg": round(persist_weight_rmse, 4),
            "persistence_baseline_mae_kg": round(persist_weight_mae, 4),
            "normalized_val_mse": round(best_val_loss, 8),
            "persistence_baseline_val_mse": round(persist_mse, 8),
            "beats_persistence": beats_persistence
        }
    }

    card_path = os.path.join(MODELS_DIR, "weight_model_card.json")
    with open(card_path, "w", encoding="utf-8") as f:
        json.dump(model_card, f, indent=2)
    print(f"📄 Saved Weight Model Card to: {card_path}")
    print(f"   Weight RMSE: {weight_rmse:.4f} kg (Persistence: {persist_weight_rmse:.4f} kg) | Beats: {beats_persistence}")


if __name__ == "__main__":
    train_weight_model()
