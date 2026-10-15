"""
🐝 HoneyChain Environmental GRU Neural Network Training (Phase 2.1)
-------------------------------------------------------------------
Trains a genuine PyTorch GRU model on multi-colony internal brood microclimate sequences:
- Input: 16-step historical sequence of 7 features:
  [temp_norm, hum_norm, sin_hour, cos_hour, sin_month, cos_month, homeostasis_err]
- Output: 2-dimensional forecast [next_temp_norm, next_hum_norm]
- Architecture: 2-layer GRU (hidden_size=32) + Linear projection head.
- Training: Strict colony hold-out validation with early stopping.
- Baseline benchmark: Evaluated against Persistence Baseline (T_{t+1} = T_t).

Outputs:
- iot/models/env_gru.pt (PyTorch state dict)
- iot/models/env_model_card.json (Empirical performance benchmarks)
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


class EnvironmentalGRU(nn.Module):
    def __init__(self, input_size=6, hidden_size=48, num_layers=2, output_size=2):
        super(EnvironmentalGRU, self).__init__()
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
            nn.Linear(hidden_size, 24),
            nn.GELU(),
            nn.Linear(24, output_size)
        )

    def forward(self, x):
        # Residual delta forecast: x[:, -1, :2] is the last observed (temp_norm, hum_norm)
        out, _ = self.gru(x)
        delta = self.fc(out[:, -1, :])
        return x[:, -1, :2] + delta


def train_env_model():
    print("=" * 80)
    print("🐝 TRAINING ENVIRONMENTAL GRU MODEL (TEMPERATURE & HUMIDITY)")
    print("=" * 80)

    dataset_path = os.path.join(PROCESSED_DIR, "train_env_dataset.npz")
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Training dataset not found: {dataset_path}. Run 05_create_training_sets.py first.")

    print(f"📁 Loading {dataset_path}...")
    data = np.load(dataset_path)
    X_train, y_train = data["X_train"], data["y_train"]
    X_val, y_val = data["X_val"], data["y_val"]

    print(f"   Train: {X_train.shape} -> {y_train.shape}")
    print(f"   Val:   {X_val.shape} -> {y_val.shape}")

    # Subsample if dataset is very large to train quickly on CPU
    if len(X_train) > 60000:
        idx = np.random.choice(len(X_train), 60000, replace=False)
        X_train, y_train = X_train[idx], y_train[idx]
        print(f"   Subsampled Train to: {X_train.shape} for high-efficiency CPU convergence")

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"   Execution device: {device}")

    # Convert to PyTorch tensors
    train_dataset = TensorDataset(torch.from_numpy(X_train), torch.from_numpy(y_train))
    val_dataset = TensorDataset(torch.from_numpy(X_val), torch.from_numpy(y_val))

    batch_size = 128
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=256, shuffle=False)

    model = EnvironmentalGRU(input_size=6, hidden_size=48, num_layers=2, output_size=2).to(device)
    criterion = nn.MSELoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=0.002, weight_decay=1e-5)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=2)

    epochs = 15
    best_val_loss = float("inf")
    best_weights_path = os.path.join(MODELS_DIR, "env_gru.pt")

    # Baseline persistence calculation on validation set
    # In features: col 0 is temp_norm, col 1 is hum_norm
    persist_preds = X_val[:, -1, :2]
    persist_mse = float(np.mean((persist_preds - y_val) ** 2))
    print(f"\n📊 Persistence Baseline Val MSE: {persist_mse:.6f}")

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
        val_losses = []
        with torch.no_grad():
            for batch_x, batch_y in val_loader:
                batch_x, batch_y = batch_x.to(device), batch_y.to(device)
                preds = model(batch_x)
                loss = criterion(preds, batch_y)
                val_losses.append(loss.item())

        train_loss = np.mean(train_losses)
        val_loss = np.mean(val_losses)
        scheduler.step(val_loss)

        improved = ""
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save(model.state_dict(), best_weights_path)
            improved = " ⭐ (Best model saved)"

        print(f"   Epoch {epoch:02d}/{epochs:02d} | Train MSE: {train_loss:.6f} | Val MSE: {val_loss:.6f}{improved}")

    elapsed = round(time.time() - start_time, 1)
    print(f"\n✅ Training complete in {elapsed}s. Best Val MSE: {best_val_loss:.6f} vs Baseline: {persist_mse:.6f}")

    # Load best weights for detailed real-world unit evaluation (°C and %)
    model.load_state_dict(torch.load(best_weights_path, map_location=device))
    model.eval()

    with open(os.path.join(MODELS_DIR, "env_scaler.json"), "r", encoding="utf-8") as f:
        scaler = json.load(f)

    t_min, t_max = scaler["temperature"]["min"], scaler["temperature"]["max"]
    h_min, h_max = scaler["humidity"]["min"], scaler["humidity"]["max"]

    with torch.no_grad():
        val_preds_norm = model(torch.from_numpy(X_val).to(device)).cpu().numpy()

    # Un-normalize to physical units
    true_temp = y_val[:, 0] * (t_max - t_min) + t_min
    pred_temp = val_preds_norm[:, 0] * (t_max - t_min) + t_min
    true_hum = y_val[:, 1] * (h_max - h_min) + h_min
    pred_hum = val_preds_norm[:, 1] * (h_max - h_min) + h_min

    temp_rmse = float(np.sqrt(np.mean((true_temp - pred_temp) ** 2)))
    temp_mae = float(np.mean(np.abs(true_temp - pred_temp)))
    hum_rmse = float(np.sqrt(np.mean((true_hum - pred_hum) ** 2)))
    hum_mae = float(np.mean(np.abs(true_hum - pred_hum)))

    # Persistence baseline in physical units (°C and %)
    persist_t = X_val[:, -1, 0] * (t_max - t_min) + t_min
    persist_h = X_val[:, -1, 1] * (h_max - h_min) + h_min
    persist_temp_rmse = float(np.sqrt(np.mean((true_temp - persist_t) ** 2)))
    persist_hum_rmse = float(np.sqrt(np.mean((true_hum - persist_h) ** 2)))

    # Residual Innovation Covariance
    res_t = true_temp - pred_temp
    res_h = true_hum - pred_hum
    cov = np.cov(np.vstack([res_t, res_h]))

    beats_persistence = bool(temp_rmse < persist_temp_rmse and hum_rmse < persist_hum_rmse)

    model_card = {
        "model_architecture": "PyTorch 2-Layer Residual GRU (input=6, hidden=48, output=2)",
        "weights_file": "env_gru.pt",
        "scaler_file": "env_scaler.json",
        "training_sequences_count": len(X_train),
        "validation_sequences_count": len(X_val),
        "features": ["temp_norm", "hum_norm", "sin_hour", "cos_hour", "sin_month", "cos_month"],
        "evaluation_metrics": {
            "temperature_rmse_c": round(temp_rmse, 4),
            "temperature_mae_c": round(temp_mae, 4),
            "temperature_persistence_rmse_c": round(persist_temp_rmse, 4),
            "humidity_rmse_pct": round(hum_rmse, 4),
            "humidity_mae_pct": round(hum_mae, 4),
            "humidity_persistence_rmse_pct": round(persist_hum_rmse, 4),
            "normalized_val_mse": round(best_val_loss, 6),
            "persistence_baseline_val_mse": round(persist_mse, 6),
            "beats_persistence": beats_persistence
        },
        "residual_innovation_covariance": [
            [round(float(cov[0, 0]), 6), round(float(cov[0, 1]), 6)],
            [round(float(cov[1, 0]), 6), round(float(cov[1, 1]), 6)]
        ]
    }

    card_path = os.path.join(MODELS_DIR, "env_model_card.json")
    with open(card_path, "w", encoding="utf-8") as f:
        json.dump(model_card, f, indent=2)
    print(f"📄 Saved Environmental Model Card to: {card_path}")
    print(f"   Temp RMSE: {temp_rmse:.4f}°C (Persistence: {persist_temp_rmse:.4f}°C) | Beats: {temp_rmse < persist_temp_rmse}")
    print(f"   Hum RMSE:  {hum_rmse:.4f}% (Persistence: {persist_hum_rmse:.4f}%) | Beats: {hum_rmse < persist_hum_rmse}")


if __name__ == "__main__":
    train_env_model()
