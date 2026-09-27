"""
HoneyChain AI — Colony Health & Biosecurity Analytics Model Training Pipeline
Aligned with KVIC Honey Mission & Apiculture Telemetry Standards

Hardware Stack & Telemetry Architecture:
- Microclimate: BME280 / DHT22 (Internal Temperature, Relative Humidity, Barometric Pressure)
- Volatile Biosecurity: MQ-135 / SGP30 (Volatile Organic Compounds / Brood Decay Index)
- Bioacoustic Spectrogram: INMP441 MEMS (UrBAN Acoustic Bands: Normal, Pre-Swarm, Queenless)
- Flight Dynamics: Dual-Beam Infrared Optical Gates (Inbound / Outbound Bee Counts)
- Hive Gravimetry: 100kg Continuous Load Cell (Honey Super & Biomass Tracking)
- Energy & Perimeter: Solar BMS TP4056 (Li-ion Voltage & PV Wattage) + PIR Sensor

Trained Artifacts:
- models/health_classifier.pkl : XGBClassifier predicting colony health status (0-3)
- models/health_regressor.pkl  : XGBRegressor predicting continuous health score (0-100)
"""

import os
import sys
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, mean_absolute_error, r2_score
from xgboost import XGBClassifier, XGBRegressor

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(SCRIPT_DIR, "hive_dataset.csv")
MODELS_DIR = os.path.join(SCRIPT_DIR, "models")

FEATURES = [
    "temperature",
    "humidity",
    "weight",
    "bee_activity",
    "pressure",
    "voc_ppm",
    "acoustic_hz",
    "ir_entrance_in",
    "ir_entrance_out",
    "pir_motion",
    "battery_v",
    "solar_w",
    "hour_of_day",
    "season_code"
]

TARGET_STATUS = "health_status"
TARGET_SCORE = "health_score"


def train_models():
    """Load validated apiary telemetry and train production XGBoost models."""
    if not os.path.exists(DATA_PATH):
        print(f"[ERROR] Dataset not found at {DATA_PATH}", file=sys.stderr)
        sys.exit(1)

    os.makedirs(MODELS_DIR, exist_ok=True)

    print(f"[*] Loading apiculture telemetry dataset from: {DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    print(f"[*] Total records: {len(df)} | Input Features ({len(FEATURES)}): {FEATURES}")

    # Verify all features exist
    missing = [f for f in FEATURES if f not in df.columns]
    if missing:
        raise ValueError(f"Missing required features in dataset: {missing}")

    X = df[FEATURES]
    y_status = df[TARGET_STATUS]
    y_score = df[TARGET_SCORE]

    # Joint stratified split so X, y_status, and y_score align perfectly
    X_train, X_test, y_status_train, y_status_test, y_score_train, y_score_test = train_test_split(
        X, y_status, y_score, test_size=0.2, random_state=42, stratify=y_status
    )

    # ──────────────────────────────────────────────────────────────────────────
    # 1. Health Status Classifier (XGBClassifier)
    # ──────────────────────────────────────────────────────────────────────────
    print("\n[*] Training Health Status Classifier (XGBoost)...")
    clf = XGBClassifier(
        n_estimators=180,
        max_depth=6,
        learning_rate=0.08,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=42,
        eval_metric="mlogloss",
    )
    clf.fit(X_train, y_status_train)

    y_pred_status = clf.predict(X_test)
    acc = accuracy_score(y_status_test, y_pred_status)
    print(f"    [OK] Accuracy: {acc * 100:.2f}%")
    print(f"    [OK] Classification Report:\n{classification_report(y_status_test, y_pred_status, digits=4)}")

    clf_path = os.path.join(MODELS_DIR, "health_classifier.pkl")
    joblib.dump(clf, clf_path)
    print(f"    [OK] Classifier model saved to: {clf_path}")

    # ──────────────────────────────────────────────────────────────────────────
    # 2. Health Score Regressor (XGBRegressor)
    # ──────────────────────────────────────────────────────────────────────────
    print("\n[*] Training Health Score Regressor (XGBoost)...")
    reg = XGBRegressor(
        n_estimators=180,
        max_depth=6,
        learning_rate=0.08,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=42,
    )
    reg.fit(X_train, y_score_train)

    y_pred_score = reg.predict(X_test)
    mae = mean_absolute_error(y_score_test, y_pred_score)
    r2 = r2_score(y_score_test, y_pred_score)
    print(f"    [OK] Mean Absolute Error (MAE): {mae:.2f}")
    print(f"    [OK] Coefficient of Determination (R2): {r2:.4f}")

    reg_path = os.path.join(MODELS_DIR, "health_regressor.pkl")
    joblib.dump(reg, reg_path)
    print(f"    [OK] Regressor model saved to: {reg_path}")

    # ──────────────────────────────────────────────────────────────────────────
    # 3. Telemetry Feature Importance Analysis
    # ──────────────────────────────────────────────────────────────────────────
    print("\n[*] Telemetry Feature Importance Ranking (Biosecurity Weights):")
    importances = clf.feature_importances_
    sorted_features = sorted(zip(FEATURES, importances), key=lambda x: -x[1])
    for feat, imp in sorted_features:
        bar = "=" * int(imp * 40)
        print(f"    - {feat:18s} : {imp:.4f} {bar}")

    print("\n[SUCCESS] Pipeline completed successfully. Production models serialized in models/")


if __name__ == "__main__":
    train_models()
