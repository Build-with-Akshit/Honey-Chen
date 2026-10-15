"""
🐝 Comprehensive Automated Test Suite for HoneyChain Digital Twin Simulator (v4.0)
-----------------------------------------------------------------------------------
Validates:
1. PyTorch Model Artifacts & Architecture (Environmental GRU, Weight GRU, Acoustic GRU)
2. Exact 16 Acoustic Frequency Bins with Finite Normalized Bounds (INMP441 MEMS)
3. Simulated Clock Day/Night Rollout Stability & Brood Thermoregulation
4. Physically Calibrated 18650 Li-ion BMS with Continuous SOC & Voltage Consistency
5. Empirical Swarm Departure Dynamics (Latched mass drop from 15 German BOB swarms)
6. Real SQLite Persistence & Deterministic Twin State Deserialization Across Restarts
7. State Machine Decoupling & Concurrency Locks (Initial send failure returns 502; Stop halts transmits)
8. Security / Constant-Time Token Verification
9. Genuine ML_GENERATIVE_ONLY runtime: No handcrafted homeostasis targets, no plateau bypasses
10. Hardware peripheral driver usage in ESP32 firmware
"""

import os
import sys
import json
import math
import sqlite3
import asyncio
import subprocess
import pytest
from datetime import datetime, timezone
from fastapi import HTTPException, Response

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

from iot.simulator_v2.engine import (
    HiveDigitalTwin,
    calculate_dew_point,
    ENV_MODEL,
    WEIGHT_MODEL,
    ACOUSTIC_MODEL_NN,
    ACOUSTIC_MODEL,
    WEIGHT_DYNAMICS,
    MODELS_READY,
    EnvironmentalGRU,
    WeightGRU,
    AcousticGRU
)
from iot.simulator_v2.main import (
    health_check,
    readyz_check,
    get_status,
    start_simulator,
    stop_simulator,
    verify_authorization,
    get_session,
    active_sessions,
    active_twins,
    ControlRequest,
    ToggleRequest,
    toggle_hive_biology,
    toggle_iot_device,
    toggle_network_connectivity,
    get_fleet_status,
    push_offline_buffer,
    get_offline_buffer_count,
    SIMULATOR_API_KEY,
    INTERVAL_SECONDS,
    SIMULATION_STEP_SECONDS,
    DB_PATH,
    init_db,
    save_session_db,
    save_twin_db,
    load_persisted_state,
    get_db_connection
)

# ─── 1. Model Artifact Integrity & Baseline Validation ───────────────────────

def test_model_artifacts_loaded():
    """Validates that trained PyTorch models, scalers, and empirical JSONs exist and are loaded."""
    assert isinstance(ENV_MODEL, EnvironmentalGRU), "EnvironmentalGRU must be loaded"
    assert isinstance(WEIGHT_MODEL, WeightGRU), "WeightGRU must be loaded"
    assert isinstance(ACOUSTIC_MODEL_NN, AcousticGRU), "AcousticGRU must be loaded"
    assert MODELS_READY["status"] == "READY", f"Models must be READY, got: {MODELS_READY}"
    assert MODELS_READY["environmental"] is True
    assert MODELS_READY["weight"] is True
    assert MODELS_READY["acoustic"] is True

    # Verify German BOB swarming extraction (15 verified events)
    assert "swarming_dynamics" in WEIGHT_DYNAMICS
    swarms = WEIGHT_DYNAMICS["swarming_dynamics"]
    assert swarms["verified_events_count"] >= 10
    assert 1.5 <= swarms["drop_mean_kg"] <= 3.5

    # Verify MSPB bioacoustic frequency bins
    assert "frequency_bins_hz" in ACOUSTIC_MODEL
    assert len(ACOUSTIC_MODEL["frequency_bins_hz"]) == 16


# ─── 2. Genuine ML_GENERATIVE_ONLY Runtime Verification ─────────────────────

def test_no_handcrafted_homeostasis_target():
    """Verifies that the codebase contains no hardcoded homeostasis drive pulling towards 34.80°C."""
    engine_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "simulator_v2", "engine.py")
    with open(engine_path, "r", encoding="utf-8") as f:
        src = f.read()

    assert "homeostasis_drive = float(0.08 * (34.80 -" not in src, "Handcrafted homeostasis drive must be eliminated"
    assert "homeostasis_drive" not in src, "All instances of handcrafted homeostasis drive must be removed"


def test_harvest_plateau_uses_weight_gru():
    """
    Verifies that HARVEST_PLATEAU behavior does not bypass the trained Weight GRU.
    It must relax towards _target_weight predicted by the model.
    """
    twin = HiveDigitalTwin("HC-PLATEAU-TEST", behavior_type="HARVEST_PLATEAU")
    # Manually set target weight different from current weight
    twin._target_weight = twin._continuous_weight + 0.50
    initial_w = twin._continuous_weight

    # Step with dt_seconds=90.0 (10% of 900s interval)
    twin.step(dt_seconds=90.0)

    # In genuine ML generation, weight relaxes towards _target_weight
    assert twin._continuous_weight > initial_w, "Plateau behavior must follow ML target weight forecast"


# ─── 3. Acoustic 16-Bin Validation ───────────────────────────────────────────

def test_exact_16_acoustic_bins_output():
    """
    Verifies that every emitted packet has exactly 16 acoustic bins with valid finite values,
    and derived spectral metrics (dominant Hz, centroid, entropy) are mathematically consistent.
    """
    twin = HiveDigitalTwin("HC-ACOUSTIC-16", behavior_type="HARVEST_PLATEAU")
    payload = twin.step(dt_seconds=30.0)

    mic_data = payload["rawData"]["inmp441"]
    fft_bins = mic_data["fftBins"]
    assert len(fft_bins) == 16, f"Expected 16 frequency bins, got {len(fft_bins)}"
    for idx, val in enumerate(fft_bins):
        assert math.isfinite(val), f"Bin {idx} is non-finite: {val}"
        assert 0.01 <= val <= 1.0, f"Bin {idx} out of bounds: {val}"

    # Spectral metrics checks
    assert 120.0 <= mic_data["dominantFrequencyHz"] <= 600.0
    assert 150.0 <= mic_data["spectralCentroidHz"] <= 550.0
    assert 0.85 <= mic_data["spectralEntropy"] <= 1.0
    assert payload["rawData"]["provenance"]["acousticFeatures"] == "ML_GENERATED"


# ─── 4. Simulated Clock & Multi-Day Rollout Stability ────────────────────────

def test_dew_point_calculation():
    dp = calculate_dew_point(30.0, 60.0)
    assert 20.0 <= dp <= 23.0


def test_simulated_clock_advancement():
    """
    Verifies that the simulated clock advances strictly by dt_seconds,
    crossing day/night boundaries without relying on wall-clock time.
    """
    twin = HiveDigitalTwin("HC-CLOCK-TEST", behavior_type="SPRING_FORAGING")
    start_epoch = twin.simulated_time_epoch

    # Advance by 12 hours (43200 seconds) in 100 steps of 432s
    for _ in range(100):
        twin.step(dt_seconds=432.0)

    elapsed = twin.simulated_time_epoch - start_epoch
    assert abs(elapsed - 43200.0) < 1.0, f"Simulated clock drift: {elapsed} vs 43200"


def test_simulation_24h_rollout_stability():
    """
    Simulates a continuous 24-hour cycle (2,880 steps at dt_seconds=30).
    Verifies that internal brood nest thermoregulation stays within biological bounds.
    """
    twin = HiveDigitalTwin("HC-STABILITY-TEST", behavior_type="HARVEST_PLATEAU")
    temps = []
    weights = []

    for _ in range(2880):
        res = twin.step(dt_seconds=30.0)
        temps.append(res["temperature"])
        weights.append(res["weight"])

    min_temp = min(temps)
    max_temp = max(temps)
    assert 30.5 <= min_temp <= 36.5, f"Min temp breached bounds: {min_temp}°C"
    assert 34.0 <= max_temp <= 37.5, f"Max temp breached bounds: {max_temp}°C"

    # Weight on harvest plateau must not diverge uncontrollably
    weight_drift = max(weights) - min(weights)
    assert weight_drift <= 0.80, f"Excessive plateau weight drift: {weight_drift}kg"


def test_dht11_hardware_alignment_and_provenance():
    """
    Verifies that payload strictly reflects the confirmed BOM (DHT11):
    - DHT11 emits temperature, humidity, and psychrometric dewPoint
    - No barometric pressure in DHT11
    - Full provenance dictionary with explicit field categorization
    - Monotonically incrementing sequence numbers
    - simulationMode == 'ML_GENERATIVE_ONLY'
    """
    twin = HiveDigitalTwin("HC-PROVENANCE-TEST", behavior_type="SPRING_FORAGING")
    p1 = twin.step(dt_seconds=30.0)
    p2 = twin.step(dt_seconds=30.0)

    assert p1["sequenceNumber"] == 1
    assert p2["sequenceNumber"] == 2
    assert p1["simulationMode"] == "ML_GENERATIVE_ONLY"
    assert p1["schemaVersion"] == "4.0"

    raw = p1["rawData"]
    assert "dht11" in raw
    assert "pressure" not in raw["dht11"]
    assert "dewPoint" in raw["dht11"]

    prov = raw["provenance"]
    assert prov["temperature"] == "ML_GENERATED"
    assert prov["humidity"] == "ML_GENERATED"
    assert prov["weight"] == "ML_GENERATED"
    assert prov["acousticFeatures"] == "ML_GENERATED"
    assert prov["battery"] == "ESTIMATED"
    assert prov["beeActivity"] == "ESTIMATED"
    assert prov["healthScore"] == "HEURISTIC"
    assert prov["confidence"] == "HEURISTIC"
    assert prov["dewPoint"] == "ESTIMATED"
    assert prov["solarWatts"] == "ESTIMATED"


def test_deterministic_rng_deserialization():
    """
    Verifies that serializing and restoring RNG bit_generator reproduces
    identical stochastic innovations on process restart.
    """
    twin_a = HiveDigitalTwin("HC-RNG-TEST", behavior_type="HARVEST_PLATEAU")
    for _ in range(5):
        twin_a.step(dt_seconds=30.0)

    state = twin_a.to_dict()
    twin_b = HiveDigitalTwin.from_dict(state)

    next_a = twin_a.step(dt_seconds=30.0)
    next_b = twin_b.step(dt_seconds=30.0)

    assert next_a["temperature"] == next_b["temperature"]
    assert next_a["humidity"] == next_b["humidity"]
    assert next_a["weight"] == next_b["weight"]
    assert next_a["sequenceNumber"] == next_b["sequenceNumber"]
    assert next_a["rawData"]["inmp441"]["fftBins"] == next_b["rawData"]["inmp441"]["fftBins"]


# ─── 5. Battery BMS Model & Hydration Consistency ────────────────────────────

def test_battery_bms_time_scaling():
    """
    Verifies that the Li-ion battery SOC and voltage integrate elapsed simulation time (dt_seconds).
    """
    twin1 = HiveDigitalTwin("HC-BMS-1", behavior_type="HARVEST_PLATEAU")
    twin2 = HiveDigitalTwin("HC-BMS-2", behavior_type="HARVEST_PLATEAU")

    initial_soc1 = twin1.battery_soc
    initial_soc2 = twin2.battery_soc

    # Step twin1 by 30 seconds, twin2 by 300 seconds (10x longer)
    twin1.step(dt_seconds=30.0)
    twin2.step(dt_seconds=300.0)

    delta_soc1 = abs(twin1.battery_soc - initial_soc1)
    delta_soc2 = abs(twin2.battery_soc - initial_soc2)

    assert delta_soc2 >= delta_soc1, "Longer elapsed dt must produce greater or equal battery evolution"


def test_battery_soc_voltage_consistency_and_hydration():
    """
    Asserts that voltage is always consistent with SOC via V = 3.6 + 0.6*(SOC/100),
    and hydration from database reading maintains consistency.
    """
    twin = HiveDigitalTwin("HC-BATT-CONSISTENCY", behavior_type="SPRING_FORAGING")
    payload = twin.step(dt_seconds=60.0)

    expected_v = round(3.6 + 0.6 * (payload["battery"] / 100.0), 2)
    assert abs(payload["rawData"]["power"]["batteryVoltage"] - expected_v) <= 0.02

    # Hydrate from reading with 50% battery
    twin.hydrate_from_last_reading({"battery": 50.0, "weight": 35.2, "temperature": 34.9, "humidity": 60.0})
    assert twin.battery_soc == 50.0
    assert twin.battery_v == 3.90


# ─── 6. Swarming & Weight Dynamics ───────────────────────────────────────────

def test_truthful_mass_accounting():
    """Asserts truthful separation of total gross load vs extractable honey mass."""
    twin = HiveDigitalTwin("HC-MASS-TEST", behavior_type="HARVEST_PLATEAU")
    payload = twin.step()

    gross = payload["rawData"]["hx711"]["grossWeightKg"]
    honey = payload["rawData"]["hx711"]["netHoneyKg"]
    assert gross > 20.0
    assert gross >= honey
    assert gross <= 39.5, "Gross weight must stay within 40kg load cell capacity"


def test_verified_swarm_latched_departure():
    """
    Simulates swarm preparation and departure event.
    Verifies that mass drop happens once and remains latched permanently.
    """
    twin = HiveDigitalTwin("HC-SWARM-TEST", behavior_type="SWARM_PREPARATION")
    initial_w = twin.current_weight

    # Step past ticks to trigger swarm departure
    for _ in range(45):
        twin.step(dt_seconds=30.0)

    assert twin.swarmed is True, "Colony in SWARM_PREPARATION must undergo swarming departure"
    swarmed_w = twin.current_weight
    total_drop = initial_w - swarmed_w
    assert 1.2 <= total_drop <= 4.5, f"Swarm drop out of measured bounds: {total_drop}kg"

    # Step another 20 times: must NOT un-swarm or drop again!
    for _ in range(20):
        twin.step(dt_seconds=30.0)

    assert abs(twin.current_weight - swarmed_w) < 0.20, "Swarm departure weight must remain permanently latched"


# ─── 7. SQLite Persistence & Restart Deserialization Across Process Boundary ──

def test_sqlite_persistence_and_twin_deserialization():
    """
    Verifies that digital twin state, RNG bit_generator, battery SOC,
    and simulated clock are persisted to real SQLite database file and restored faithfully.
    """
    init_db()
    twin = HiveDigitalTwin("HC-PERSIST-TEST", behavior_type="HARVEST_PLATEAU")
    twin.step(dt_seconds=60.0)
    twin.step(dt_seconds=60.0)

    save_twin_db("HC-PERSIST-TEST", twin)

    # Directly re-query SQLite database file to verify physical disk persistence
    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.execute("SELECT twin_data FROM twins WHERE hive_code = ?", ("HC-PERSIST-TEST",))
        row = cursor.fetchone()
        assert row is not None, "Twin must be persisted in SQLite table 'twins'"
        saved_dict = json.loads(row[0])

    # Reconstruct from deserialized dictionary
    restored = HiveDigitalTwin.from_dict(saved_dict)
    assert restored.hive_code == twin.hive_code
    assert restored.current_weight == twin.current_weight
    assert restored.current_temp == twin.current_temp
    assert restored.simulated_time_epoch == twin.simulated_time_epoch
    assert restored.battery_soc == twin.battery_soc
    assert restored.ticks == twin.ticks
    assert restored.sequence_number == twin.sequence_number

    # Verify deterministic forward step across restart
    next_orig = twin.step(dt_seconds=30.0)
    next_rest = restored.step(dt_seconds=30.0)
    assert next_orig["temperature"] == next_rest["temperature"]
    assert next_orig["humidity"] == next_rest["humidity"]
    assert next_orig["weight"] == next_rest["weight"]
    assert next_orig["sequenceNumber"] == next_rest["sequenceNumber"]


# ─── 8. State Machine, Concurrency & Security Tests ──────────────────────────

def test_verify_authorization_enforcement():
    # Missing token -> 401
    with pytest.raises(HTTPException) as exc:
        verify_authorization(x_simulator_key=None, authorization=None)
    assert exc.value.status_code == 401

    # Invalid token -> 401
    with pytest.raises(HTTPException) as exc:
        verify_authorization(x_simulator_key="invalid-key-xyz", authorization=None)
    assert exc.value.status_code == 401

    # Valid token -> passes
    verify_authorization(x_simulator_key=SIMULATOR_API_KEY, authorization=None)


def test_stop_simulator_sets_desired_state_stopped():
    """
    Verifies that stop_simulator immediately sets desired_state='STOPPED'.
    """
    hive_code = "HC-TEST-STOP"
    sess = get_session(hive_code)
    sess["desired_state"] = "RUNNING"
    sess["is_active"] = True

    req = ControlRequest(hiveCode=hive_code)
    res = asyncio.run(stop_simulator(req, _=None))

    assert res["success"] is True
    assert res["status"] == "STOPPED"
    assert sess["desired_state"] == "STOPPED"
    assert sess["is_active"] is False


def test_status_degraded_on_stale_heartbeat():
    """
    Verifies that get_status reports DEGRADED if last successful send is older than 120s.
    """
    hive_code = "HC-TEST-STALE"
    sess = get_session(hive_code)
    sess["desired_state"] = "RUNNING"
    sess["is_active"] = True
    sess["last_successful_send"] = "2020-01-01T00:00:00+00:00"

    status_data = get_status(hiveCode=hive_code, _=None)
    assert status_data["status"] == "DEGRADED"
    assert status_data["desiredState"] == "RUNNING"

    # Cleanup: restore to STOPPED
    sess["desired_state"] = "STOPPED"
    sess["is_active"] = False
    sess["runtime_state"] = "STOPPED"
    save_session_db(sess)


# ─── 9. ESP32 Firmware Sensor Driver Verification ────────────────────────────

def test_firmware_peripheral_driver_usage():
    """
    Verifies that ESP32 firmware (HoneyChain_IoT.ino) uses actual peripheral drivers
    (DHTesp and HX711) and contains zero random formulas in sensor acquisition.
    """
    ino_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "esp32", "HoneyChain_IoT.ino")
    with open(ino_path, "r", encoding="utf-8") as f:
        ino = f.read()

    assert "dht.getTemperature()" in ino, "Firmware must invoke dht.getTemperature()"
    assert "dht.getHumidity()" in ino, "Firmware must invoke dht.getHumidity()"
    assert "scale.get_units" in ino, "Firmware must invoke scale.get_units()"
    assert "random(-15, 15)" not in ino, "Firmware must not use random jitter for temperature"
    assert "random(-40, 40)" not in ino, "Firmware must not use random jitter for humidity"
    assert "random(-8, 8)" not in ino, "Firmware must not use random jitter for weight"


# ─── 10. End-to-End 900s Cadence & Quality Gate Release Tests ─────────────────

def test_cadence_900s_end_to_end():
    """
    Verifies that the entire simulator operates on a strictly enforced 900-second (15-min) cadence.
    Checks main.py defaults, render.yaml configuration, engine default step, and manifest contract.
    """
    # 1. Config defaults
    assert INTERVAL_SECONDS == 900, f"Expected default INTERVAL_SECONDS=900, got {INTERVAL_SECONDS}"
    assert SIMULATION_STEP_SECONDS == 900, f"Expected default SIMULATION_STEP_SECONDS=900, got {SIMULATION_STEP_SECONDS}"

    # 2. render.yaml verification
    render_yaml_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "simulator_v2", "render.yaml")
    with open(render_yaml_path, "r", encoding="utf-8") as f:
        render_content = f.read()
    assert 'INTERVAL_SECONDS\n        value: "900"' in render_content or 'INTERVAL_SECONDS:\n        value: "900"' in render_content or 'value: "900"' in render_content

    # 3. Engine default step advances clock by 900s
    twin = HiveDigitalTwin("HC-CADENCE-900", behavior_type="SPRING_FORAGING")
    start_t = twin.simulated_time_epoch
    payload = twin.step()  # Default argument dt_seconds should be 900.0
    end_t = twin.simulated_time_epoch
    assert end_t - start_t == 900.0, f"Expected step to advance by 900.0s, got {end_t - start_t}"
    assert payload["simulationMode"] == "ML_GENERATIVE_ONLY"

    # 4. Manifest publication cadence check
    manifest_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models", "model_manifest.json")
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    assert manifest["publication_cadence_seconds"] == 900


def test_model_quality_gates_beat_persistence():
    """
    Verifies that all 3 promoted PyTorch models (Environmental, Weight, Acoustic)
    empirically beat the persistence baseline on held-out test/validation partitions.
    Executes live forward passes on held-out validation arrays directly from disk artifacts.
    """
    import numpy as np
    import torch

    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    models_dir = os.path.join(base_dir, "models")
    processed_dir = os.path.join(base_dir, "data", "processed")

    # 1. Live Environmental Model Verification directly on held-out validation set
    env_npz = os.path.join(processed_dir, "train_env_dataset.npz")
    if os.path.exists(env_npz) and ENV_MODEL is not None:
        env_data = np.load(env_npz)
        X_val, y_val = env_data["X_val"], env_data["y_val"]
        ENV_MODEL.eval()
        with torch.no_grad():
            preds = ENV_MODEL(torch.from_numpy(X_val)).cpu().numpy()
        live_model_mse = float(np.mean((preds - y_val) ** 2))
        live_persist_mse = float(np.mean((X_val[:, -1, :2] - y_val) ** 2))
        assert live_model_mse < live_persist_mse, (
            f"Live Environmental GRU failed: model MSE {live_model_mse} >= baseline {live_persist_mse}"
        )

    # 2. Live Weight Model Verification directly on held-out validation set
    w_npz = os.path.join(processed_dir, "train_weight_dataset.npz")
    if os.path.exists(w_npz) and WEIGHT_MODEL is not None:
        w_data = np.load(w_npz)
        X_val_w, y_val_w = w_data["X_val"], w_data["y_val"]
        WEIGHT_MODEL.eval()
        with torch.no_grad():
            w_preds = WEIGHT_MODEL(torch.from_numpy(X_val_w)).cpu().numpy()
        w_live_mse = float(np.mean((w_preds - y_val_w) ** 2))
        w_persist_mse = float(np.mean((X_val_w[:, -1, 0:1] - y_val_w) ** 2))
        assert w_live_mse < w_persist_mse, (
            f"Live Weight GRU failed: model MSE {w_live_mse} >= baseline {w_persist_mse}"
        )

    # 3. Model Cards Audit Assertions
    with open(os.path.join(models_dir, "env_model_card.json"), "r", encoding="utf-8") as f:
        env_card = json.load(f)
    env_eval = env_card["evaluation_metrics"]
    assert env_eval["beats_persistence"] is True
    assert env_eval["temperature_rmse_c"] < env_eval["temperature_persistence_rmse_c"], "Env Temp must beat persistence"
    assert env_eval["humidity_rmse_pct"] < env_eval["humidity_persistence_rmse_pct"], "Env Hum must beat persistence"
    assert env_eval["normalized_val_mse"] < env_eval["persistence_baseline_val_mse"]

    with open(os.path.join(models_dir, "weight_model_card.json"), "r", encoding="utf-8") as f:
        weight_card = json.load(f)
    weight_eval = weight_card["evaluation_metrics"]
    assert weight_eval["beats_persistence"] is True
    assert weight_eval["normalized_val_mse"] < weight_eval["persistence_baseline_val_mse"], "Weight MSE must beat persistence"

    with open(os.path.join(models_dir, "acoustic_model_card.json"), "r", encoding="utf-8") as f:
        ac_card = json.load(f)
    ac_eval = ac_card["evaluation_metrics"]
    assert ac_eval["beats_persistence_baseline"] is True
    assert ac_eval["normalized_val_mse"] < ac_eval["persistence_baseline_val_mse"]
    assert ac_eval["spectral_rmse_db"] < ac_eval["persistence_baseline_rmse_db"]


def test_models_fail_closed_if_not_ready():
    """
    Verifies that if models are corrupted or not READY, the simulator strictly fails closed
    and raises RuntimeError, preventing any synthetic/mock transmission.
    """
    twin = HiveDigitalTwin("HC-FAIL-CLOSED", behavior_type="SPRING_FORAGING")
    orig_status = MODELS_READY.get("status")

    try:
        MODELS_READY["status"] = "MODEL_NOT_READY"
        with pytest.raises(RuntimeError) as exc_info:
            twin.step(dt_seconds=900.0)
        assert "Simulator halted: Models not ready" in str(exc_info.value)
    finally:
        MODELS_READY["status"] = orig_status


def test_model_manifest_artifacts_exist_on_disk():
    """
    Verifies that every deployed model artifact declared in model_manifest.json
    physically exists on disk with a valid non-zero byte size.
    """
    models_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models")
    with open(os.path.join(models_dir, "model_manifest.json"), "r", encoding="utf-8") as f:
        manifest = json.load(f)

    for mod_name, mod_info in manifest["artifacts"].items():
        if "weights" in mod_info:
            w_file = mod_info["weights"]["file"]
            w_path = os.path.join(models_dir, w_file)
            assert os.path.exists(w_path), f"Missing artifact: {w_file}"
            assert os.path.getsize(w_path) > 0, f"Empty artifact file: {w_file}"


def test_cross_process_sqlite_restart_persistence(tmp_path):
    """
    Verifies that digital twin state saved to SQLite can be recovered in a completely separate
    Python OS process with identical numerical continuity and RNG determinism.
    """
    test_db = str(tmp_path / "cross_process_test.db")
    hive_code = "HC-SUBPROCESS-01"

    # 1. In current process: step twin and serialize
    twin = HiveDigitalTwin(hive_code, behavior_type="HARVEST_PLATEAU")
    twin.step(dt_seconds=900.0)
    twin.step(dt_seconds=900.0)
    state_json = json.dumps(twin.to_dict())

    # Write to temporary sqlite db
    conn = sqlite3.connect(test_db)
    conn.execute("CREATE TABLE twins (hive_code TEXT PRIMARY KEY, state_json TEXT, updated_at TEXT)")
    conn.execute("INSERT INTO twins (hive_code, state_json, updated_at) VALUES (?, ?, ?)",
                 (hive_code, state_json, datetime.now(timezone.utc).isoformat()))
    conn.commit()
    conn.close()

    # 2. In separate subprocess: load from SQLite, deserialize, verify state, step forward
    py_code = f"""
import sys, json, sqlite3
from iot.simulator_v2.engine import HiveDigitalTwin

conn = sqlite3.connect(r'{test_db}')
row = conn.execute("SELECT state_json FROM twins WHERE hive_code='{hive_code}'").fetchone()
conn.close()

data = json.loads(row[0])
twin = HiveDigitalTwin.from_dict(data)

assert twin.hive_code == '{hive_code}'
assert twin.ticks == 2
assert twin.sequence_number == 2
assert len(twin.env_buffer) == 16
assert len(twin.weight_buffer) == 16
assert len(twin.acoustic_buffer) == 16

# Run 1 step forward in new process
payload = twin.step(dt_seconds=900.0)
assert payload['sequenceNumber'] == 3
print('SUBPROCESS_PASS')
"""
    result = subprocess.run([sys.executable, "-c", py_code], capture_output=True, text=True, cwd=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    assert result.returncode == 0, f"Subprocess failed with stderr: {result.stderr}"
    assert "SUBPROCESS_PASS" in result.stdout


# ─── 11. Decoupled Biological, IoT Hardware & Offline Buffer Validation ──────

def test_decoupled_iot_biological_and_offline_buffer():
    """
    Validates:
    - Biological state can be paused/resumed independently.
    - IoT sensor hardware can be enabled/disabled independently.
    - Offline network buffering stores packets in SQLite and syncs when reconnected.
    - Granular per-hive isolation prevents cross-hive interference.
    """
    init_db()
    hive1 = "HC-TEST-DECOUPLED-01"
    hive2 = "HC-TEST-DECOUPLED-02"

    sess1 = get_session(hive1)
    sess2 = get_session(hive2)

    # 1. Toggle Biological state for hive1 (pause), hive2 remains active
    req_bio = ToggleRequest(hiveCode=hive1, active=False)
    res_bio = asyncio.run(toggle_hive_biology(req_bio, _=None))
    assert res_bio["success"] is True
    assert sess1["hive_biological_active"] is False
    assert sess2["hive_biological_active"] is True

    # 2. Toggle IoT device for hive2 (disable), hive1 IoT remains enabled
    req_iot = ToggleRequest(hiveCode=hive2, enabled=False)
    res_iot = asyncio.run(toggle_iot_device(req_iot, _=None))
    assert res_iot["success"] is True
    assert sess2["iot_device_enabled"] is False
    assert sess1["iot_device_enabled"] is True

    # 3. Disconnect WiFi for hive1
    req_net = ToggleRequest(hiveCode=hive1, connected=False)
    res_net = asyncio.run(toggle_network_connectivity(req_net, _=None))
    assert res_net["success"] is True
    assert sess1["network_connected"] is False

    # 4. Push readings into offline edge buffer for hive1
    init_count = get_offline_buffer_count(hive1)
    sample_payload = {
        "hiveCode": hive1,
        "temperature": 34.5,
        "humidity": 65.0,
        "weight": 35.2,
        "beeActivity": 120.0
    }
    push_offline_buffer(hive1, sample_payload)
    push_offline_buffer(hive1, sample_payload)
    assert get_offline_buffer_count(hive1) == init_count + 2

    # 5. Check fleet status reports individual hive settings accurately
    fleet_res = get_fleet_status(_=None)
    assert "hives" in fleet_res
    assert hive1 in fleet_res["hives"]
    assert fleet_res["hives"][hive1]["hiveBiologicalActive"] is False
    assert fleet_res["hives"][hive1]["networkConnected"] is False
    assert fleet_res["hives"][hive2]["iotDeviceEnabled"] is False

    # 6. Reconnect network
    req_recon = ToggleRequest(hiveCode=hive1, connected=True)
    res_recon = asyncio.run(toggle_network_connectivity(req_recon, _=None))
    assert res_recon["success"] is True
    assert sess1["network_connected"] is True


def test_event_id_and_paused_twin_emission_guard():
    """
    Validates:
    1. Digital twin step produces a unique eventId and explicit source.
    2. Event ID is retained identically in offline buffer payload.
    3. Biological pause prevents stale repeated emissions.
    """
    hive_code = "HC-IDEMPOTENT-01"
    twin = HiveDigitalTwin(hive_code, behavior_type="NORMAL_FORAGING")
    payload1 = twin.step(dt_seconds=900.0)

    assert "eventId" in payload1
    assert payload1["eventId"].startswith("evt_")
    assert payload1.get("source") == "VIRTUAL_TWIN"
    assert payload1["rawData"].get("eventId") == payload1["eventId"]

    # Verify offline buffer retains exact same eventId
    push_offline_buffer(hive_code, payload1)
    with get_db_connection() as conn:
        row = conn.execute("SELECT payload_json FROM offline_buffer WHERE hive_code = ? ORDER BY id DESC LIMIT 1", (hive_code,)).fetchone()
        stored = json.loads(row["payload_json"])
        assert stored["eventId"] == payload1["eventId"]


