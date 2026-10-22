# 🧠 Multimodal Neural Inference & Physical Sensor Layer Specification

> **Document Version**: 4.0.0  
> **Target Subsystem**: `iot/simulator_v2/engine.py`  
> **Model Architectures**: 2-Layer Residual Gated Recurrent Units (PyTorch)  
> **Primary Training Corpora**: UrBAN (MuSAE), German BOB (42 colonies), MSPB 1.0/2.0 (Audio)

---

## 1. Deep Learning Model Architectures & Dataset Grounding

The HoneyChain Digital Twin Engine executes three specialized PyTorch Gated Recurrent Unit (GRU) neural networks running at a 15-minute inference cadence:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Temporal Context Vector                         │
│             [Hour Sin/Cos, Day-of-Year Sin/Cos, Month Sin/Cos]         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         ▼                          ▼                          ▼
┌───────────────────┐      ┌───────────────────┐      ┌───────────────────┐
│ Environmental GRU │      │  Gravimetric GRU  │      │  Bioacoustic GRU  │
│   (env_gru.pt)    │      │  (weight_gru.pt)  │      │ (acoustic_gru.pt) │
├───────────────────┤      ├───────────────────┤      ├───────────────────┤
│ Input: 6 features │      │ Input: 4 features │      │ Input: 18 features│
│ Hidden: 48 units  │      │ Hidden: 32 units  │      │ Hidden: 64 units  │
│ Output: [Temp, RH]│      │ Output: [Weight]  │      │ Output: [16 Bins] │
└─────────┬─────────┘      └─────────┬─────────┘      └─────────┬─────────┘
          │                          │                          │
          ▼                          ▼                          ▼
Brood Nest Microclimate     Living Gross Mass Scale   16-Band Spectral Energy
  [34.5°C – 35.5°C]           [30.0kg – 40.0kg]          [122Hz – 580Hz]
```

### 1.1 Environmental Microclimate (`models/env_gru.pt`)
* **Architecture:** 2-Layer Residual GRU (`input_size=6, hidden_size=48, num_layers=2, output_size=2`).
* **Input Vector:** Normalized previous temperature, normalized relative humidity, sinusoidal diurnal cycle (`sin_hour`, `cos_hour`), and seasonal solar position (`sin_month`, `cos_month`).
* **Training Corpus:** Combined **UrBAN** (66,000 hourly records) and **MSPB 1.0** (178,000 15-min transitions).
* **Target Outputs:** Core brood nest temperature (°C) and relative humidity (%).
* **ADC Sensor Noise Injection:** Calibrated against physical DHT11/BME280 noise envelopes ($\sigma_{\text{temp}} = \pm 0.15^\circ\text{C}, \sigma_{\text{hum}} = \pm 0.40\% \text{ RH}$).

### 1.2 Gravimetric Scale Dynamics (`models/weight_gru.pt`)
* **Architecture:** 2-Layer Residual GRU (`input_size=4, hidden_size=32, num_layers=2, output_size=1`).
* **Input Vector:** Normalized scale weight, rolling 24-hour weight delta, solar hour, seasonal calendar progression.
* **Training Corpus:** **German BOB Dataset** (241,457 continuous records across 42 beehive scales).
* **Target Output:** Continuous hive mass dynamics (tare weight 18.5 kg + colony biomass 3.5 kg + active honey stores).
* **Sensor Emulation:** HX711 24-bit ADC noise model ($\sigma = 0.0069\text{ kg}$) with hardware-safe clamp at 39.5 kg (Bosche H40A single-point 40kg load cell limit).

### 1.3 Bioacoustic Spectral Dynamics (`models/acoustic_gru.pt`)
* **Architecture:** 2-Layer Residual GRU (`input_size=18, hidden_size=64, num_layers=2, output_size=16`).
* **Input Vector:** 16 previous normalized FFT bins, diurnal hour, and ambient excitation index.
* **Training Corpus:** **MSPB 1.0 & 2.0** (178,826 raw 16-channel audio spectrum frames).
* **Target Outputs:** 16 discrete FFT frequency bins spanning 122 Hz to 580 Hz:
  * Dominant frequency derivation ($f_{\text{dom}} = \arg\max(P)$).
  * Spectral centroid ($\mu_f = \frac{\sum f_i P_i}{\sum P_i}$).
  * Shannon spectral entropy ($H = -\sum p_i \log_2(p_i)$).

---

## 2. Hardware Physics Layer Equations

Parameters not directly predicted by the neural networks are derived through empirical physics models:

### 2.1 TP4056 Solar BMS & 18650 Lithium-Ion Subsystem
Apiary nodes operate entirely off-grid using a 5V/5W monocrystalline solar panel and an 18650 Li-ion cell (2600 mAh):
* **Solar Insolation:** Modeled via solar elevation function:
  $$P_{\text{solar}}(t) = \max\left(0, 4.5 \cdot \sin\left(\frac{\pi (t - 6)}{12}\right)\right)\text{ Watts for } 6 \le t \le 18$$
* **State of Charge (SOC):** Evaluates net energy balance between solar charge current and ESP32 current draw (~120 mA active WiFi transmission vs ~35 mA deep sleep cycle):
  $$V_{\text{batt}} = 3.60 + 0.60 \cdot \left(\frac{\text{SOC}}{100}\right)\text{ Volts}$$

### 2.2 Bee Flight Traffic Activity Index
Modeled as an optical gate / infrared counter at the hive entrance:
$$\text{Activity Index} = f(\text{Insolation}, T_{\text{core}}) \in [0.0, 1.0]$$
Worker foraging flight ceases below 14.0°C; maximum flight velocity occurs under bright daylight ($P_{\text{solar}} > 2.5\text{W}$) with brood nest stability.

### 2.3 Psychrometric Magnus-Tetens Dew Point
Derived psychrometrically from instantaneous temperature $T$ (°C) and relative humidity $\text{RH}$ (%):
$$\alpha(T, \text{RH}) = \frac{17.27 \cdot T}{237.7 + T} + \ln\left(\frac{\text{RH}}{100}\right)$$
$$T_{\text{dew}} = \frac{237.7 \cdot \alpha(T, \text{RH})}{17.27 - \alpha(T, \text{RH})}$$

### 2.4 Multi-Parameter Health Score
Evaluates physiological deviation from ideal homeostasis ($T_0 = 34.8^\circ\text{C}, \text{RH}_0 = 55.0\%, H_0 = 0.32$):
$$\text{Health Score} = 100 - \left( 12 \cdot |T - T_0| + 0.6 \cdot |\text{RH} - \text{RH}_0| + 35 \cdot \max(0, H - 0.40) \right)$$
Clamped strictly to $[0, 100]$ and mapped to qualitative alerts (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).