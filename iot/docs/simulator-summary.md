# 🐝 Digital Twin Simulator Architecture & Telemetry Parameter Specification

> **Document Version**: 4.0.0  
> **Target Service**: `iot/simulator_v2/` (FastAPI + PyTorch)  
> **Simulation Engine**: Continuous Bio-Physical State Space with 15-Minute GRU Inference  
> **Ingestion Route**: `POST /api/iot/readings`

---

## 1. System Overview

The HoneyChain Digital Twin Simulator (`iot/simulator_v2/engine.py`) is an autonomous bio-physical simulation engine designed to replicate live smart apiary telemetry. Rather than employing synthetic pseudorandom tables, it couples **three trained PyTorch Deep Learning models** with **first-principles sensor hardware physics** and **biological mass conservation laws**.

---

## 2. Telemetry Parameters & Provenance Classification

All emitted telemetry parameters are formally classified under explicit data provenance categories:

### 2.1 Microclimate Dynamics (DHT11 / BME280)
* **`temperature` (°C)**:
  * **Provenance**: `ML_GENERATED`
  * **Source**: Forecasted by PyTorch `EnvironmentalGRU` (`env_gru.pt`, trained on UrBAN & MSPB datasets). Injected with physical ADC quantization jitter ($\pm 0.15^\circ\text{C}$).
* **`humidity` (% RH)**:
  * **Provenance**: `ML_GENERATED`
  * **Source**: Forecasted by `EnvironmentalGRU`. Injected with physical sensor noise ($\pm 0.40\% \text{ RH}$), bounded within $[20\%, 95\%]$.
* **`dewPoint` (°C)**:
  * **Provenance**: `ESTIMATED`
  * **Source**: Computed psychrometrically via the Magnus-Tetens formula based on current temperature and relative humidity.

### 2.2 Gravimetric & Hive Mass (HX711 + 40kg Load Cell)
* **`grossWeightKg` / `weight` (kg)**:
  * **Provenance**: `ML_GENERATED`
  * **Source**: Forecasted by PyTorch `WeightGRU` (`weight_gru.pt`, trained on German BOB 44 colonies). Injected with 24-bit ADC noise ($\sigma = 0.0069\text{ kg}$). Hard clamped at 39.5 kg to prevent load-cell deformation.
* **`tareWeightKg` (18.5 kg)**:
  * **Provenance**: `PHYSICAL_CONSTANT`
  * **Source**: Structural dry weight (wooden deep box, bottom board, inner cover, outer telescoping lid, and 10 empty wax frames).
* **`netHoneyKg` (kg)**:
  * **Provenance**: `PHYSICAL_CONSERVATION`
  * **Formula**: $\max(0.0, \text{Gross Weight} - \text{Tare Weight} - \text{Colony Biomass (3.5kg)})$.
* **`weightDelta24h` (kg)**:
  * **Provenance**: `MEASURED_METRIC`
  * **Source**: Rolling 24-hour differential tracking net diurnal nectar accumulation versus nocturnal moisture evaporation.
* **`swarmingMassDrop` (kg)**:
  * **Provenance**: `EMPIRICAL_EVENT`
  * **Source**: Upon thermal activation of the `SWARM_PREPARATION` state, executes an empirical mass drop of 1.8–2.8 kg based on historical German BOB swarming curves.

### 2.3 Bioacoustic Soundscape (INMP441 MEMS Microphone)
* **`fftBins` (16 Normalized Channels)**:
  * **Provenance**: `ML_GENERATED`
  * **Source**: Forecasted by PyTorch `AcousticGRU` (`acoustic_gru.pt`, trained on MSPB raw hive recordings). 16 discrete frequency bins spanning 122 Hz to 580 Hz.
* **`dominantFreqHz` (Hz)**:
  * **Provenance**: `DERIVED_ANALYTICS`
  * **Source**: Peak power bin within the 16-channel spectrum. Typical colony equilibrium centers at 220–250 Hz; queenless piping shifts to 400–550 Hz.
* **`spectralCentroidHz` (Hz)**:
  * **Provenance**: `DERIVED_ANALYTICS`
  * **Source**: Spectral mass center computed as $\sum(f_i \cdot P_i) / \sum(P_i)$.
* **`spectralEntropy`**:
  * **Provenance**: `DERIVED_ANALYTICS`
  * **Source**: Shannon entropy index reflecting colony agitation and harmonic disorder. Infestation stress (Varroa destructor) elevates entropy above 0.75.

### 2.4 Power Management (TP4056 Solar BMS + 18650 Battery)
* **`battery` / `batterySoc` (%)**:
  * **Provenance**: `ESTIMATED`
  * **Source**: State of Charge derived from the non-linear Li-ion discharge curve under diurnal solar insolation and ESP32 current consumption.
* **`batteryVoltage` (V)**:
  * **Provenance**: `ESTIMATED`
  * **Source**: Mapped between 3.60 V (cutoff) and 4.20 V (float full charge).
* **`solarWatts` (W)**:
  * **Provenance**: `ESTIMATED`
  * **Source**: Modeled through solar elevation angles between 06:00 and 18:00 (up to 4.5 W peak).

### 2.5 Hive Flight Gate Traffic
* **`beeActivity` (0.0 to 1.0 / 0 to 100%)**:
  * **Provenance**: `ESTIMATED`
  * **Source**: Modeled optical gate traffic at the hive landing board. Governed by daylight solar insolation and a 14.0°C minimum flight temperature threshold.

---

## 3. Cadence & Stateful Execution

* **Publication Interval**: Fixed at 900 seconds (15 minutes).
* **State Persistence**: SQLite transactional storage (`simulator.db`) preserves continuous time, sequence counters, bit-generator seeds, and rolling feature buffers across process restarts.
* **Fail-Closed Execution**: If any of the three PyTorch models fail to load or initialize, simulation halts immediately without generating fallback random data.