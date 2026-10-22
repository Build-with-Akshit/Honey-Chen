# 🐝 HoneyChain IoT Hardware Capability & Sensor Verification Matrix

> **Document Version**: 4.0.0  
> **Target Platform**: ESP32-S3 / ESP32 Dual-Core DevKit V1  
> **Simulation Hardware Emulation**: Wokwi Circuit Fixture (`iot/esp32/diagram.json`)  
> **Firmware Implementation**: `iot/esp32/HoneyChain_IoT.ino`  
> **Publication Cadence**: 900 seconds (15 minutes)

---

## 1. Physical Sensor Specifications & Integration

| Sensor Modality | Hardware Component | Physical Operating Range | Sensor Noise / Resolution | Firmware Driver | Digital Twin Simulation Physics |
|---|---|---|---|---|---|
| **Brood Microclimate (Temperature)** | DHT11 / DHT22 (Aosong) | 0.0°C – 50.0°C | $\pm 0.5^\circ\text{C}$ accuracy, 0.1°C resolution, jitter $\mathcal{N}(0, 0.15^\circ\text{C})$ | `DHTesp.h` (Single-bus GPIO) | PyTorch `EnvironmentalGRU` (2-layer Residual GRU, 6 physical features) |
| **Brood Microclimate (Humidity)** | DHT11 / DHT22 (Aosong) | 20.0% – 95.0% RH | $\pm 2.0\%$ accuracy, 0.1% resolution, jitter $\mathcal{N}(0, 0.40\%)$ | `DHTesp.h` (Single-bus GPIO) | PyTorch `EnvironmentalGRU` (residual humidity innovation) |
| **Hive Gross Mass (Load Cell)** | Bosche H40A Single-Point | 0.0 kg – 40.0 kg (Tare: ~18.5kg, Gross safe max: 39.5kg) | 24-bit ADC resolution ($\approx 0.005\text{kg}$), noise $\sigma = 0.0069\text{kg}$ | `HX711.h` (Clock/Data bit-bang) | PyTorch `WeightGRU` (2-layer Residual GRU, trained on 18-42kg German BOB single-box hives) |
| **Bioacoustic Soundscape** | INMP441 MEMS Omnidirectional Microphone | 60 Hz – 15,000 Hz ($\text{SNR} = 61\text{ dBA}$) | 24-bit $I^2S$ DMA sampling @ 16 kHz | `driver/i2s.h` standard DMA buffer (ESP-IDF) | PyTorch `AcousticGRU` (16 normalized frequency bins [122Hz – 580Hz] trained on MSPB 1.0/2.0) |
| **Power Management (BMS)** | TP4056 + 18650 Li-ion 3000mAh | 3.0V – 4.2V (0% – 100% SOC) | Internal voltage divider to ADC pin (GPIO 34/35) | `analogRead()` with calibrated attenuation | Li-ion non-linear discharge curve + solar diurnal insolation model |

---

## 2. Wokwi Hardware Emulation Boundaries

| Subsystem | Wokwi Emulation Capability | Hardware In-the-Loop Test Fixture Strategy | Boundary & Reality Disclosure |
|---|---|---|---|
| **Microclimate (DHT11)** | Wokwi provides `wokwi-dht22` component. | Uses `wokwi-dht22` as a drop-in single-bus hardware timing test fixture. Pin assignments and `DHTesp` driver calls are 100% identical. | DHT22 has higher internal precision than DHT11, but the digital single-bus protocol and byte parity handshake are identical. |
| **Load Cell (HX711)** | Standard Wokwi simulation lacks analog wheatstone bridge strain gauges. | Firmware verifies software driver initialization and 24-bit read timing against simulated digital pulses. | True physical strain gauge calibration factors ($k \approx 21850$) must be verified with physical calibration weights on real hardware. |
| **Microphone (INMP441)** | Wokwi ESP32 core emulates $I^2S$ registers, but does not provide real-time room audio capture into DMA buffers. | Firmware utilizes standard ESP-IDF `driver/i2s.h` DMA descriptors (`I2S_MODE_MASTER`, `I2S_CHANNEL_FMT_ONLY_LEFT`). | Live ambient hive acoustic captures require physical INMP441 wiring inside the hive super. |
| **WiFi & HTTP Post** | Wokwi simulated WiFi gateway (`Wokwi-GUEST`) transmits authentic HTTP POST JSON payloads to backend endpoints. | End-to-end network transmission verified with TLS / plaintext test endpoints. | Field deployment uses cellular GSM/LTE-M (SIM7080G) or rural LoRaWAN gateways in apiaries without local WiFi. |

---

## 3. Sensor Observation Noise & Provenance Policy

Each transmitted reading undergoes transparent data lineage labeling:
- **`ML_GENERATED`**: Sensor readings produced by validated PyTorch GRU neural networks operating at 15-minute cadence without handcrafted heuristics.
- **`ESTIMATED`**: Physical estimates derived from direct biological/electrical dynamics (solar wattage, battery discharge, dew point).
- **`HEURISTIC_DIAGNOSTICS`**: Edge decision-support classifications (Varroa stress, Queenless distress, Swarm preparation). These represent rule-based bioacoustic threshold decision support and are explicitly disclaimed as non-clinical assays.
