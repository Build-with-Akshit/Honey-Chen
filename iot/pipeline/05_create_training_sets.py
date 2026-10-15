"""
🐝 HoneyChain Training Dataset Generator (Phase 1.5)
----------------------------------------------------
Prepares structured windowed arrays for training real Neural Network models:
1. Environmental Model Dataset (Temp + Humidity GRU):
   - Sources: `urban_env_clean.csv.gz` + `mspb_env_clean.csv.gz`
   - Strict Colony-Level Holdout (Zero data leakage): 80% colonies Train, 20% colonies Val.
   - Sequence windowing: 16 time steps (historical context) -> 1 step forecast.
   - Features: `[temp_norm, hum_norm, sin_hour, cos_hour, sin_month, cos_month, homeostasis_delta]`
   - Targets: `[next_temp_norm, next_hum_norm]`
2. Weight Model Dataset (Load Cell Trajectory GRU):
   - Source: `bob_weight_trajectories.csv.gz`
   - Strict Colony-Level Holdout: 80% colonies Train, 20% colonies Val.
   - Sequence windowing: 16 steps -> 1 step forecast.
   - Features: `[weight_norm, delta_norm, sin_hour, cos_hour]`
   - Target: `[next_weight_norm]`

Outputs:
- `iot/data/processed/train_env_dataset.npz` (X_train, y_train, X_val, y_val, feature_names)
- `iot/data/processed/train_weight_dataset.npz` (X_train, y_train, X_val, y_val, feature_names)
- `iot/models/env_scaler.json` & `iot/models/weight_scaler.json`
"""

import os
import sys
import json
import math
import numpy as np
import pandas as pd

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
PROCESSED_DIR = os.path.join(DATA_DIR, "processed")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(PROCESSED_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)

WINDOW_SIZE = 16


def build_env_dataset():
    print("\n" + "=" * 80)
    print("🐝 [1/2] BUILDING ENVIRONMENTAL TRAINING DATASET (STRICT COLONY SPLIT)")
    print("=" * 80)

    urban_path = os.path.join(PROCESSED_DIR, "urban_env_clean.csv.gz")
    mspb_path = os.path.join(PROCESSED_DIR, "mspb_env_clean.csv.gz")

    dfs = []
    if os.path.exists(urban_path):
        u_df = pd.read_csv(urban_path)
        u_df["colony_uid"] = "urban_" + u_df["tag_number"].astype(str)
        dfs.append(u_df[["dt", "colony_uid", "temperature", "humidity", "is_cadence_valid"]])
        print(f"   Loaded UrBAN: {len(u_df):,} rows")

    if os.path.exists(mspb_path):
        m_df = pd.read_csv(mspb_path)
        # Preserve source dataset identity (MSPB_1_D1 vs MSPB_2_D3) to avoid tag number collisions across distinct cohorts
        src_tag = m_df["source_dataset"].astype(str).str.lower().str.replace(" ", "_") if "source_dataset" in m_df.columns else "mspb"
        m_df["colony_uid"] = "mspb_" + src_tag + "_" + m_df["tag_number"].astype(str)
        dfs.append(m_df[["dt", "colony_uid", "temperature", "humidity", "is_cadence_valid"]])
        print(f"   Loaded MSPB: {len(m_df):,} rows")

    if not dfs:
        raise FileNotFoundError("Clean environmental datasets not found in processed directory!")

    combined = pd.concat(dfs, ignore_index=True)
    combined["dt"] = pd.to_datetime(combined["dt"], utc=True)
    print(f"   Total combined environmental records: {len(combined):,}")

    unique_colonies = sorted(combined["colony_uid"].unique().tolist())
    np.random.seed(42)
    shuffled_colonies = np.random.permutation(unique_colonies).tolist()

    split_idx = max(1, int(len(shuffled_colonies) * 0.8))
    train_colonies = set(shuffled_colonies[:split_idx])
    val_colonies = set(shuffled_colonies[split_idx:])

    print(f"   Colonies Split: {len(train_colonies)} Train colonies | {len(val_colonies)} Held-out Validation colonies")

    # Min-Max Normalization parameters
    temp_min, temp_max = 15.0, 42.0
    hum_min, hum_max = 20.0, 95.0

    env_scaler = {
        "temperature": {"min": temp_min, "max": temp_max},
        "humidity": {"min": hum_min, "max": hum_max},
        "window_size": WINDOW_SIZE,
        "features": ["temp_norm", "hum_norm", "sin_hour", "cos_hour", "sin_month", "cos_month"]
    }
    with open(os.path.join(MODELS_DIR, "env_scaler.json"), "w", encoding="utf-8") as f:
        json.dump(env_scaler, f, indent=2)

    def extract_sequences(colony_set):
        X_seqs = []
        y_targets = []
        for c_id, grp in combined.groupby("colony_uid"):
            if c_id not in colony_set:
                continue
            g = grp.sort_values("dt").reset_index(drop=True)
            if len(g) < WINDOW_SIZE + 5:
                continue

            # Pure physical feature engineering (zero homeostasis target leakage)
            t_norm = (g["temperature"].values - temp_min) / (temp_max - temp_min)
            h_norm = (g["humidity"].values - hum_min) / (hum_max - hum_min)
            hours = g["dt"].dt.hour.values + (g["dt"].dt.minute.values / 60.0)
            sin_h = np.sin(2.0 * np.pi * hours / 24.0)
            cos_h = np.cos(2.0 * np.pi * hours / 24.0)
            doy = g["dt"].dt.dayofyear.values
            sin_m = np.sin(2.0 * np.pi * doy / 365.25)
            cos_m = np.cos(2.0 * np.pi * doy / 365.25)

            feats = np.column_stack([t_norm, h_norm, sin_h, cos_h, sin_m, cos_m])

            cadence_valid = g["is_cadence_valid"].values

            # Sliding windows: target is next (t+1) step
            # Enforce that EVERY consecutive transition across the 16-step window AND target is strictly valid (no gaps)
            for i in range(len(g) - WINDOW_SIZE):
                if not np.all(cadence_valid[i + 1 : i + WINDOW_SIZE + 1]):
                    continue
                X_seqs.append(feats[i : i + WINDOW_SIZE])
                y_targets.append([t_norm[i + WINDOW_SIZE], h_norm[i + WINDOW_SIZE]])

        return np.array(X_seqs, dtype=np.float32), np.array(y_targets, dtype=np.float32)

    X_train, y_train = extract_sequences(train_colonies)
    X_val, y_val = extract_sequences(val_colonies)

    print(f"   Generated Windowed Sequences:")
    print(f"      Train: X={X_train.shape}, y={y_train.shape}")
    print(f"      Validation: X={X_val.shape}, y={y_val.shape}")

    out_npz = os.path.join(PROCESSED_DIR, "train_env_dataset.npz")
    np.savez_compressed(
        out_npz,
        X_train=X_train, y_train=y_train,
        X_val=X_val, y_val=y_val,
        feature_names=env_scaler["features"]
    )
    print(f"💾 Saved Environmental Training Set to: {out_npz}")


def build_weight_dataset():
    print("\n" + "=" * 80)
    print("🐝 [2/2] BUILDING WEIGHT SCALE TRAINING DATASET (STRICT COLONY SPLIT)")
    print("=" * 80)

    bob_path = os.path.join(PROCESSED_DIR, "bob_weight_trajectories.csv.gz")
    if not os.path.exists(bob_path):
        raise FileNotFoundError(f"Clean BOB trajectories not found: {bob_path}")

    df = pd.read_csv(bob_path)
    df["dt"] = pd.to_datetime(df["time"], errors="coerce")
    df = df.dropna(subset=["dt", "weight_kg", "weight_delta"])
    
    # Filter strictly to single-box hives within 18.0 - 42.0 kg matching 40kg Bosche load cell hardware capacity
    df = df[(df["weight_kg"] >= 18.0) & (df["weight_kg"] <= 42.0)].copy()
    print(f"   Loaded BOB single-box trajectories (18-42kg): {len(df):,} rows across {df['colony_id'].nunique()} colonies")

    unique_colonies = sorted(df["colony_id"].unique().tolist())
    np.random.seed(42)
    shuffled_colonies = np.random.permutation(unique_colonies).tolist()

    split_idx = max(1, int(len(shuffled_colonies) * 0.8))
    train_colonies = set(shuffled_colonies[:split_idx])
    val_colonies = set(shuffled_colonies[split_idx:])

    print(f"   Colonies Split: {len(train_colonies)} Train colonies | {len(val_colonies)} Held-out Validation colonies")

    w_min, w_max = 18.0, 42.0
    d_min, d_max = -0.05, 0.05

    weight_scaler = {
        "weight_kg": {"min": w_min, "max": w_max},
        "weight_delta": {"min": d_min, "max": d_max},
        "window_size": WINDOW_SIZE,
        "features": ["weight_norm", "delta_norm", "sin_hour", "cos_hour"]
    }
    with open(os.path.join(MODELS_DIR, "weight_scaler.json"), "w", encoding="utf-8") as f:
        json.dump(weight_scaler, f, indent=2)

    def extract_weight_sequences(colony_set):
        X_seqs = []
        y_targets = []
        for c_id, grp in df.groupby("colony_id"):
            if c_id not in colony_set:
                continue
            g = grp.sort_values("dt").reset_index(drop=True)
            if len(g) < WINDOW_SIZE + 5:
                continue

            w_norm = np.clip((g["weight_kg"].values - w_min) / (w_max - w_min), 0.0, 1.0)
            d_norm = np.clip((g["weight_delta"].values - d_min) / (d_max - d_min), 0.0, 1.0)
            hours = g["dt"].dt.hour.values + (g["dt"].dt.minute.values / 60.0)
            sin_h = np.sin(2.0 * np.pi * hours / 24.0)
            cos_h = np.cos(2.0 * np.pi * hours / 24.0)

            feats = np.column_stack([w_norm, d_norm, sin_h, cos_h])

            # Calculate time difference between consecutive records (in seconds)
            dt_diff = g["dt"].diff().dt.total_seconds().values
            # Valid continuous sampling: consecutive steps within 60s to 3600s (strictly filtering multi-day and seasonal winter gaps)
            dt_contiguous = (dt_diff >= 60.0) & (dt_diff <= 3600.0)

            stride = max(1, len(g) // 1500)
            for i in range(0, len(g) - WINDOW_SIZE, stride):
                # Ensure all transitions across the 16-step window AND target step are contiguous
                if not np.all(dt_contiguous[i + 1 : i + WINDOW_SIZE + 1]):
                    continue
                X_seqs.append(feats[i : i + WINDOW_SIZE])
                y_targets.append([w_norm[i + WINDOW_SIZE]])

        return np.array(X_seqs, dtype=np.float32), np.array(y_targets, dtype=np.float32)

    X_train, y_train = extract_weight_sequences(train_colonies)
    X_val, y_val = extract_weight_sequences(val_colonies)

    print(f"   Generated Weight Windowed Sequences:")
    print(f"      Train: X={X_train.shape}, y={y_train.shape}")
    print(f"      Validation: X={X_val.shape}, y={y_val.shape}")

    out_npz = os.path.join(PROCESSED_DIR, "train_weight_dataset.npz")
    np.savez_compressed(
        out_npz,
        X_train=X_train, y_train=y_train,
        X_val=X_val, y_val=y_val,
        feature_names=weight_scaler["features"]
    )
    print(f"💾 Saved Weight Training Set to: {out_npz}")


def main():
    build_env_dataset()
    build_weight_dataset()
    print("\n✅ Training dataset creation complete.")


if __name__ == "__main__":
    main()
