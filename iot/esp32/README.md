# 🐝 HoneyChain IoT ESP32 Simulator & Sentinel Node Firmware

This directory contains the production-grade ESP32 firmware and multi-tier simulator suite for HoneyChain (SIH Problem Statement SIH26021).

---

## 🏗️ Architecture Overview

The simulation follows a 5-layer decoupled architecture:

```
┌───────────────────────────────────────────────────────────────┐
│ 1. Hive Environment Simulator (engine.py)                     │
│    • PyTorch GRUs (MSPB 1.0/2.0 + UrBAN + German BOB)         │
│    • 15-Minute Cadence Homeostasis & Langevin SDE Diffusion   │
└───────────────────────────────┬───────────────────────────────┘
                                │
┌───────────────────────────────▼───────────────────────────────┐
│ 2. Virtual ESP32 / Hardware Layer                             │
│    Option A: Wokwi Electronic Simulator (diagram.json)        │
│    Option B: Headless Python Device Layer (virtual_esp32.py)  │
│    • DHT11 GPIO21: Temp, Humidity (No barometric pressure)    │
│    • HX711 40kg Load Cell GPIO16/4: Mass conservation        │
│    • INMP441 I2S GPIO14/15/32: 16-bin Bioacoustics            │
│    • TP4056 BMS: Battery & Solar telemetry (ESTIMATED)       │
└───────────────────────────────┬───────────────────────────────┘
                                │
┌───────────────────────────────▼───────────────────────────────┐
│ 3. Authenticated Telemetry Transmission                       │
│    • HTTP POST with x-device-key & Monotonic Sequence Number  │
└───────────────────────────────┬───────────────────────────────┘
                                │
┌───────────────────────────────▼───────────────────────────────┐
│ 4. HoneyChain Backend & PostgreSQL                            │
│    • /api/iot/readings -> Ingestion & SensorReading table     │
└───────────────────────────────┬───────────────────────────────┘
                                │
┌───────────────────────────────▼───────────────────────────────┐
│ 5. HoneyChain Dashboard & AI Advisory                         │
│    • Sensor Tab: Real-time graphs & SIMULATED status badge    │
│    • AI Advisor: Harvest readiness & Colony Health analytics  │
└───────────────────────────────────────────────────────────────┘
```

---

## 🔌 Hardware Bill of Materials (BOM ~₹1,100)

| Component | Pin / Interface | Function in HoneyChain |
|---|---|---|
| **ESP32 / ESP32-S3** | Dual-core 240MHz, Wi-Fi | Edge microcontroller & TinyML evaluation |
| **DHT11** | `GPIO 21` (Single-Bus) | Brood nest temperature & humidity |
| **HX711 + 40kg Load Cell** | `DOUT=GPIO 16`, `SCK=GPIO 4` | Continuous gross weight & honey accumulation |
| **INMP441 MEMS Mic** | `BCLK=GPIO 14`, `WS=GPIO 15`, `SD=GPIO 32` | 16-bin bioacoustic spectral analysis |
| **TP4056 BMS + Li-ion** | Power rail | Solar charging & battery status (ESTIMATED) |
| **Status LED** | `GPIO 2` | Network and transmission indicator |

---

## 🚀 How to Run the ESP32 Simulators

### Option 1: Headless Virtual ESP32 Node (`virtual_esp32.py`)
Run the virtual microcontroller directly from your terminal. Ideal for rapid testing, continuous telemetry generation, and headless CI:

```bash
# Test 5 cycles in dry-run mode (local inspect, no network):
python iot/esp32/virtual_esp32.py --hive HC-HIVE-02 --interval 5 --cycles 5 --dry-run

# Run live transmission to cloud backend:
python iot/esp32/virtual_esp32.py --hive HC-HIVE-02 --interval 30
```

### Option 2: Wokwi Online Web Simulator
1. Open [Wokwi ESP32 Simulator](https://wokwi.com/esp32).
2. Create a new ESP32 project.
3. Replace the default sketch with the contents of [`HoneyChain_IoT.ino`](file:///c:/Akshit/Blockchain/Honey-chan/iot/esp32/HoneyChain_IoT.ino).
4. Replace `diagram.json` with the contents of [`diagram.json`](file:///c:/Akshit/Blockchain/Honey-chan/iot/esp32/diagram.json).
5. Click **Play (Start Simulation)**.
6. The virtual ESP32 connects to Wokwi virtual Wi-Fi (`Wokwi-GUEST`), samples the virtual DHT11 and HX711 scale, and streams HTTP telemetry directly to the HoneyChain backend!

### Option 3: Wokwi in VS Code (with Wokwi Extension)
1. Install the official **Wokwi Simulator** extension in VS Code.
2. Open [`iot/esp32/diagram.json`](file:///c:/Akshit/Blockchain/Honey-chan/iot/esp32/diagram.json).
3. Press `F1` and select **Wokwi: Start Simulator**.

---

## 🔒 Provenance & Honesty Contract
All telemetry emitted by the simulator includes machine-readable provenance metadata:
- `simulationMode`: `"WOKWI_SIMULATOR"` or `"ML_GENERATIVE_ONLY"`
- `temperature`: `"HARDWARE_DHT11"` or `"ML_GENERATED"`
- `dewPoint`: `"ESTIMATED"` (Psychrometric Magnus-Tetens formula)
- `battery` & `solarWatts`: `"ESTIMATED"`
- `healthScore` & `confidence`: `"HEURISTIC"`
