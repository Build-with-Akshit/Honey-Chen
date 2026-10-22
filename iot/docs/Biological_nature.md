# 🐝 Apis Mellifera Bio-Physical Homeostasis & Microclimate Specification

> **Document Version**: 4.0.0  
> **Biological Subject**: *Apis cerana indica* / *Apis mellifera*  
> **Sensory Reference**: Internal Brood Comb DHT11/BME280 & Bosche H40A Gravimetric Sensor  
> **Scientific Focus**: Core Thermoregulation, Incubation Humidity, and Living Scale Dynamics

---

## 1. Brood Nest Core Thermoregulation (Social Homeostasis)

A healthy honeybee colony functions as a superorganism capable of **social thermoregulation**. The internal core of the brood nest (where the queen lays eggs and larvae develop through pupation) is strictly maintained within a physiological band of **34.5°C to 35.5°C** (peaking under heat stress at ~36.5°C).

### Biological Mechanisms
* **Hypothermia Defense (<33.0°C):** If internal temperature drops below 33.0°C, developing pupae die or emerge with deformed morphological traits (shortened lifespans, wing venation defects). Bees cluster tightly over the comb, isometric flight muscles shiver rapidly to decouple wing gears, and metabolic heat is injected directly into brood cells.
* **Hyperthermia Defense (>36.5°C):** Bees actively vent the comb by synchronizing wing fanning (170–200 Hz acoustic phenotype), deploying water droplets onto comb cell rims, and creating evaporative convective cooling currents.
* **Telemetry Trajectory:** Afternoon diurnal observations (15:00–22:00) demonstrate stable ~35.5°C–36.0°C plateaus, with slight nocturnal metabolic relaxation settling near 34.5°C—consistent with empirical internal sensor measurements.

---

## 2. Brood Incubation Relative Humidity (50% – 65% RH)

Comb relative humidity is tightly regulated between **50% and 65% RH** within the brood sphere:

* **Desiccation Risk (<50% RH):** Low relative humidity desiccates newly hatched eggs and unsealed larval instars, resulting in elevated brood mortality and worker cannibalism of dried larvae.
* **Fungal & Pathogenic Proliferation (>70% RH):** Sustained excessive humidity creates condensation, accelerating Chalkbrood fungal infections (*Ascosphaera apis*) and promoting stonebrood molds (*Aspergillus* spp.).
* **Telemetry Trajectory:** The observed 52% to 56% RH steady-state band reflects continuous active hive ventilation and worker homeostatic control.

---

## 3. Hive Gravimetric Mass Dynamics & Diurnal Foraging

A standard 10-frame single-deep box hive (wooden super, wax frames, honey stores, and ~30,000–50,000 adult bees biomass) establishes a dry structural and biological tare between **30.0 kg and 40.0 kg**. A baseline of ~36.8 kg represents a mature, active colony.

### Diurnal Weight Fluctuation Cycle
1. **Diurnal Nectar Inflow (Daylight 08:00–17:00):** Forager worker bees return with raw floral nectar, increasing total mass by **+200 g to +600 g (+0.2 kg to +0.6 kg)** during active forage flow.
2. **Nocturnal Moisture Curing (Night 19:00–05:00):** Raw nectar containing 60–80% water is cured into ripe honey (<18% moisture). Intensive nocturnal wing fanning evaporates excess water, reducing scale mass by **-150 g to -350 g (-0.15 kg to -0.35 kg)**.
3. **Net 24-Hour Growth:** Under steady nectar flow, net daily accumulation typically ranges between **+50 g and +250 g/day**.

---

## 4. Scale Sensitivity & Visualization Calibration

In telemetry dashboards, visualizing daily foraging dynamics requires deliberate vertical domain scaling:

$$\Delta W_{\text{daily}} \approx 0.25\text{ kg} \implies \frac{0.25\text{ kg}}{25.0\text{ kg (Full Range 20–45kg)}} = 1.0\%\text{ of canvas height}$$

* **Wide Scale (20 kg – 45 kg):** Essential for structural macro-events: honey harvesting (-10 kg to -15 kg steps) and swarming absconsion (-2.0 kg to -3.5 kg steps).
* **Narrow Dynamic Zoom (±1.5 kg window):** Essential for inspecting 24-hour diurnal foraging curves and nocturnal evaporation slopes, matching commercial apiary telemetry systems (BroodMinder, Arnia, BeeWatch).
