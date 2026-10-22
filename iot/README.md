# 🐝 HoneyChain IoT & Edge Intelligence Subsystem

The HoneyChain IoT subsystem provides continuous, physical-layer provenance for apiculture by coupling **physical and virtualized ESP32 edge telemetry** with a **Deep Learning Digital Twin Simulator** (PyTorch GRU Neural Networks). 

It continuously monitors hive microclimate, acoustics, scale weight, and power subsystems, streaming tamper-evident telemetry directly to the HoneyChain platform (`/api/iot/readings`).

---

## 🏛️ Subsystem Architecture

```
                  ┌──────────────────────────────────────────────┐
                  │          Real Physical Hardware              │
                  │  ESP32-S3 + BME280 + HX711 + INMP441 + Solar │
                  └──────────────────────┬───────────────────────┘
                                         │  (WiFi / HTTP POST)
                                         ▼
┌───────────────────────────┐    ┌──────────────────────────────────┐
│   ML Digital Twin Engine  ├────►  HoneyChain Backend Ingestion    │
│  FastAPI + PyTorch GRU    │    │        (/api/iot/readings)       │
│  (iot/simulator_v2/)      │    └─────────────────┬────────────────┘
└───────────────────────────┘                      │
                                                   ▼
                                         ┌─────────────────────┐
                                         │ PostgreSQL / Prisma │
                                         │ + Next.js Platform  │
                                         └─────────────────────┘
```

---

## 📂 Directory Structure

| Directory / File | Description |
| :--- | :--- |
| [`esp32/`](./esp32/) | Real Arduino C++ firmware (`HoneyChain_IoT.ino`), Wokwi wiring diagram (`diagram.json`), and virtual ESP32 sender. |
| [`models/`](./models/) | Pre-trained PyTorch GRU state dicts (`acoustic_gru.pt`, `env_gru.pt`, `weight_gru.pt`), model cards, and JSON physics profiles. |
| [`pipeline/`](./pipeline/) | Reproducible data engineering pipeline trained on real open bioacoustic & hive datasets (UrBAN, German BOB, MSPB). |
| [`simulator_v2/`](./simulator_v2/) | Production 24/7 Digital Twin simulator service with FastAPI, stateful SQLite persistence, and Docker support. |
| [`docs/`](./docs/) | Deep research documentation: bioacoustics biology, hardware matrix, telemetry schemas, and mathematical modeling. |
| [`tests/`](./tests/) | Automated PyTest validation suite for telemetry contracts, state transitions, and edge anomaly detection. |

---

## 🔬 Deep Learning Models & Research Grounding

All biological thresholds and neural models are trained and calibrated on real apiculture research datasets:

1. **Acoustic Phenotyping (`models/acoustic_gru.pt`):**
   * **170–200 Hz:** Nectar Dehydration Wing Fanning (active honey ripening).
   * **200–260 Hz:** Queenright Equilibrium Drone (optimal colony harmony).
   * **300–400 Hz:** Pre-Swarming Acoustic Surge (scout piping 20–45 min prior).
   * **400–600 Hz:** Queenless Distress Piping (queen missing/dead).
   * **Spectral Entropy > 0.75:** Varroa Destructor infestation stress signature.
2. **Weight Scale Dynamics (`models/weight_gru.pt`):**
   * Diurnal foraging curve + 48-hour plateau detection (optimal extraction indicator).
3. **Microclimate Homeostasis (`models/env_gru.pt`):**
   * Dynamic internal hive temperature (34.5°C ± 1.0°C) and relative humidity (55–65% RH) maintenance.

---

## 🚀 Running the Simulator Locally

### 1. Quickstart (Root Workspace)
You can launch the intelligent simulator directly using the workspace command:
```bash
npm run sim
```

### 2. Manual Launch with Python
```bash
# Navigate to simulator directory
cd iot/simulator_v2

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
python main.py
```
The simulator will bind to `http://localhost:8080`, exposing interactive endpoints and broadcasting real-time sensor updates.

---

## 🧪 Running Automated Tests

Run the complete simulator validation test suite using `pytest`:
```bash
pytest iot/tests/ -v
```

---

## 🛠️ Physical ESP32 Hardware Deployment

To flash physical ESP32-WROOM-32 or ESP32-S3 microcontrollers:
1. Open [`esp32/HoneyChain_IoT.ino`](./esp32/HoneyChain_IoT.ino) in Arduino IDE or PlatformIO.
2. Configure your WiFi credentials (`WIFI_SSID`, `WIFI_PASSWORD`).
3. Set `API_URL` to your deployed HoneyChain platform URL (e.g., `https://honey-chain-team-vanguard15.vercel.app/api/iot/readings`).
4. Connect BME280 (I2C: GPIO 21/22), HX711 (DT: GPIO 4, SCK: GPIO 5), and INMP441 (I2S: SCK 14, WS 15, SD 32).
5. Compile and upload!
