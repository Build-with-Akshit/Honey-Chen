"""
🐝 HoneyChain Acoustic GRU Neural Network Training (Phase 2.3 / 3.3)
-------------------------------------------------------------------
Trains a genuine PyTorch GRU model on multi-colony MSPB 1.0 (D1) & MSPB 2.0 (D3) bioacoustic sequences:
- Input: 16-step historical sequence of 18 features:
  [16 normalized FFT frequency bins (122-580 Hz), sin_hour, cos_hour]
- Output: 16-dimensional continuous forecast [next 16 normalized FFT frequency bins]
- Architecture: 2-layer Residual GRU (hidden_size=64) + projection head with residual innovation skip.
- Training: Strict colony-level holdout validation with early stopping.
- Baseline benchmark: Evaluated against Persistence Baseline (F_{t+1} = F_t).

Outputs:
- iot/models/acoustic_gru.pt (PyTorch state dict)
- iot/models/acoustic_scaler.json (Min-Max dB scaling bounds)
- iot/models/acoustic_model_card.json (Empirical performance benchmarks)
"""

import os
import sys
import json
import math
import time
import numpy as np
import pandas as pd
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

WINDOW_SIZE = 16


class AcousticGRU(nn.Module):
    def __init__(self, input_size=18, hidden_size=64, num_layers=2, output_size=16):
        super(AcousticGRU, self).__init__()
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
            nn.Linear(hidden_size, 32),
            nn.GELU(),
            nn.Linear(32, output_size)
        )

    def forward(self, x):
        # x shape: (batch_size, seq_len, 18)
        out, _ = self.gru(x)
        delta = self.fc(out[:, -1, :])
        # Residual innovation connection: add delta to the last step's 16 bins
        return x[:, -1, :16] + delta


def train_acoustic_model():
    print("=" * 80)
    print("🐝 TRAINING BIOACOUSTIC GRU MODEL (MSPB MULTI-COLONY 16-BIN SPECTRUM)")
    print("=" * 80)

    dataset_path = os.path.join(PROCESSED_DIR, "mspb_acoustic_clean.csv.gz")
    if not os.path.exists(dataset_path):
        raise FileNotFoundError(f"Acoustic dataset not found: {dataset_path}")

    print(f"📁 Loading {dataset_path}...")
    df = pd.read_csv(dataset_path)
    bin_cols = [c for c in df.columns if c.startswith("hz_")]
    if len(bin_cols) != 16:
        raise ValueError(f"Expected 16 FFT frequency bin columns, found {len(bin_cols)}")

    # Filter out hardware dropouts (NaNs)
    df = df.dropna(subset=bin_cols).reset_index(drop=True)
    # Source-qualified colony UID to prevent cohort collisions between D1 and D3
    src_tag = df["source_dataset"].astype(str).str.lower().str.replace(" ", "_") if "source_dataset" in df.columns else "mspb"
    df["colony_uid"] = "mspb_" + src_tag + "_" + df["tag_number"].astype(str)
    print(f"   Clean acoustic frames: {len(df):,} across {df['colony_uid'].nunique()} distinct source colonies")

    df["dt"] = pd.to_datetime(df["dt"], utc=True)

    bin_vals = df[bin_cols].values
    db_min = float(np.percentile(bin_vals, 0.5))
    db_max = float(np.percentile(bin_vals, 99.5))
    print(f"   dB Normalization Bounds: min={db_min:.2f} dB, max={db_max:.2f} dB")

    # Strict colony-level holdout partition
    colonies = df["colony_uid"].unique()
    np.random.seed(42)
    shuffled_col = np.random.permutation(colonies)
    split = max(1, int(len(shuffled_col) * 0.8))
    train_cols = set(shuffled_col[:split])
    val_cols = set(shuffled_col[split:])

    print(f"   Colonies Split: {len(train_cols)} Train colonies | {len(val_cols)} Held-out Validation colonies")

    def build_sequences(col_set, max_per_col=250):
        X_seqs = []
        y_targets = []
        for c_id, grp in df.groupby("colony_uid"):
            if c_id not in col_set:
                continue
            # Strictly sort by timestamp within each colony
            g = grp.sort_values("dt").reset_index(drop=True)
            if len(g) < WINDOW_SIZE + 5:
                continue

            # Check cadence between consecutive frames (nominal 15-min interval: 720s to 1800s)
            dt_diff = g["dt"].diff().dt.total_seconds().values
            cadence_valid = (dt_diff >= 720.0) & (dt_diff <= 1800.0)

            hours = g["dt"].dt.hour.values + (g["dt"].dt.minute.values / 60.0)
            sin_h = np.sin(2.0 * np.pi * hours / 24.0)
            cos_h = np.cos(2.0 * np.pi * hours / 24.0)
            b_vals = g[bin_cols].values
            norm_b = np.clip((b_vals - db_min) / (db_max - db_min), 0.0, 1.0)
            g_feats = np.column_stack([norm_b, sin_h, cos_h])

            stride = max(1, len(g) // max_per_col)
            for i in range(0, len(g) - WINDOW_SIZE, stride):
                # Ensure all transitions across the 16-step window and target step are strictly contiguous
                if not np.all(cadence_valid[i + 1 : i + WINDOW_SIZE + 1]):
                    continue
                X_seqs.append(g_feats[i : i + WINDOW_SIZE])
                y_targets.append(norm_b[i + WINDOW_SIZE])

        return np.array(X_seqs, dtype=np.float32), np.array(y_targets, dtype=np.float32)

    X_train, y_train = build_sequences(train_cols)
    X_val, y_val = build_sequences(val_cols)
    print(f"   Windowed Sequences: Train={X_train.shape}, Validation={X_val.shape}")

    # Save acoustic scaler
    freq_bins_hz = [
        122.07, 152.59, 183.11, 213.62, 244.14, 274.66, 305.18, 335.69,
        366.21, 396.73, 427.25, 457.76, 488.28, 518.80, 549.32, 579.83
    ]
    acoustic_scaler = {
        "dataset": "MSPB 1.0 & 2.0 Bioacoustics",
        "window_size": WINDOW_SIZE,
        "frequency_bins_hz": freq_bins_hz,
        "bin_column_names": bin_cols,
        "db_bounds": {"min": db_min, "max": db_max},
        "features": bin_cols + ["sin_hour", "cos_hour"]
    }
    with open(os.path.join(MODELS_DIR, "acoustic_scaler.json"), "w", encoding="utf-8") as f:
        json.dump(acoustic_scaler, f, indent=2)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"   Execution device: {device}")

    # Persistence baseline
    persist_val = X_val[:, -1, :16]
    persist_mse = float(np.mean((persist_val - y_val) ** 2))
    print(f"\n📊 Persistence Baseline Val MSE on 16 Bins: {persist_mse:.6f}")

    train_dataset = TensorDataset(torch.from_numpy(X_train), torch.from_numpy(y_train))
    val_dataset = TensorDataset(torch.from_numpy(X_val), torch.from_numpy(y_val))

    batch_size = 128
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=256, shuffle=False)

    model = AcousticGRU(input_size=18, hidden_size=64, num_layers=2, output_size=16).to(device)
    criterion = nn.MSELoss()
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=2)

    epochs = 6
    best_val_loss = float("inf")
    best_weights_path = os.path.join(MODELS_DIR, "acoustic_gru.pt")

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
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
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

        print(f"   Epoch {epoch:02d}/{epochs:02d} | Train MSE: {train_loss:.6f} | Val MSE: {val_loss:.6f}{improved}", flush=True)

    elapsed = round(time.time() - start_time, 1)
    print(f"\n✅ Training complete in {elapsed}s. Best Val MSE: {best_val_loss:.6f} vs Baseline: {persist_mse:.6f}")

    # Load best weights and compute per-bin metrics
    model.load_state_dict(torch.load(best_weights_path, map_location=device))
    model.eval()
    with torch.no_grad():
        val_preds_norm = model(torch.from_numpy(X_val).to(device)).cpu().numpy()

    # Convert normalized predictions back to dB
    true_db = y_val * (db_max - db_min) + db_min
    pred_db = val_preds_norm * (db_max - db_min) + db_min
    persist_db = persist_val * (db_max - db_min) + db_min

    db_rmse = float(np.sqrt(np.mean((true_db - pred_db) ** 2)))
    persist_db_rmse = float(np.sqrt(np.mean((true_db - persist_db) ** 2)))

    beats_baseline = bool(best_val_loss < persist_mse)

    model_card = {
        "model_architecture": "PyTorch 2-Layer Residual GRU (input=18, hidden=64, output=16)",
        "weights_file": "acoustic_gru.pt",
        "scaler_file": "acoustic_scaler.json",
        "training_sequences_count": len(X_train),
        "validation_sequences_count": len(X_val),
        "evaluation_metrics": {
            "normalized_val_mse": round(best_val_loss, 6),
            "persistence_baseline_val_mse": round(persist_mse, 6),
            "spectral_rmse_db": round(db_rmse, 4),
            "persistence_baseline_rmse_db": round(persist_db_rmse, 4),
            "beats_persistence_baseline": beats_baseline
        },
        "frequency_bins_hz": freq_bins_hz
    }

    card_path = os.path.join(MODELS_DIR, "acoustic_model_card.json")
    with open(card_path, "w", encoding="utf-8") as f:
        json.dump(model_card, f, indent=2)

    print(f"📄 Saved Acoustic Model Card to: {card_path}")
    print(f"   Spectral RMSE: {db_rmse:.3f} dB vs Baseline: {persist_db_rmse:.3f} dB (Beats baseline: {beats_baseline})")


if __name__ == "__main__":
    train_acoustic_model()
