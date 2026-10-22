# 🐝 HoneyChain IoT Telemetry Contract & Protocol Specification

> **Contract Version**: 4.0.0  
> **Publication Cadence**: Exactly 900 seconds (15.0 minutes)  
> **Payload Format**: JSON (UTF-8)  
> **Ingestion Endpoint**: `POST /api/iot/readings`  
> **Authorization**: `X-Simulator-Key` or `Bearer <JWT/DeviceKey>` HMAC verified

---

## 1. Cadence & Idempotency Rules

1. **Cadence Invariance**:
   - Every published telemetry packet corresponds to a 15-minute observation epoch (`$\Delta t = 900\text{s}$`).
   - Intermediate 30-second continuous smoothing ticks are prohibited from cloud transmission.
   - For demo or testing acceleration (`CADENCE_SLEEP_SECONDS < 900`), each tick advances the simulated clock by 900 seconds of biological time, ensuring that every published packet represents a fresh neural network inference.

2. **Idempotency & Sequence Monotonicity**:
   - `sequenceNumber`: Strictly monotonically increasing 64-bit integer per hive.
   - `timestamp`: UTC ISO-8601 string (`YYYY-MM-DDTHH:MM:SS+00:00`).
   - Duplicate sequence numbers or non-monotonic timestamps are rejected by the cloud database.

3. **Fail-Closed Gate**:
   - If any required PyTorch model (`EnvironmentalGRU`, `WeightGRU`, `AcousticGRU`) fails to load or fails its quality gate (`MODELS_READY["status"] != "READY"`), simulation transmission is blocked completely. Zero synthetic or fabricated mock data is emitted.

---

## 2. Complete Telemetry Payload Schema

```json
{
  "hiveCode": "HC-HIVE-02",
  "timestamp": "2026-10-15T12:00:00+00:00",
  "temperature": 34.8,
  "humidity": 55.4,
  "weight": 31.25,
  "beeActivity": 78.4,
  "battery": 94.2,
  "sequenceNumber": 482,
  "schemaVersion": "4.0",
  "simulationMode": "ML_GENERATIVE_ONLY",
  "rawData": {
    "source": "DIGITAL_TWIN_SIMULATOR",
    "simulationMode": "ML_GENERATIVE_ONLY",
    "sequenceNumber": 482,
    "schemaVersion": "4.0",
    "provenance": {
      "temperature": "ML_GENERATED",
      "humidity": "ML_GENERATED",
      "weight": "ML_GENERATED",
      "beeActivity": "ESTIMATED",
      "battery": "ESTIMATED",
      "healthScore": "HEURISTIC",
      "confidence": "HEURISTIC",
      "acousticFeatures": "ML_GENERATED",
      "solarWatts": "ESTIMATED",
      "dewPoint": "ESTIMATED"
    },
    "dht11": {
      "temperature": 34.8,
      "humidity": 55.4,
      "dewPoint": 24.6,
      "sensorModel": "DHT11",
      "interface": "GPIO Single-Bus"
    },
    "bme280": {
      "temperature": 34.8,
      "humidity": 55.4,
      "dewPoint": 24.6,
      "status": "LEGACY_ALIAS_DHT11"
    },
    "hx711": {
      "grossWeightKg": 31.25,
      "tareWeightKg": 18.5,
      "netHoneyKg": 12.75,
      "weightDelta24h": 0.42,
      "loadCellCapacityKg": 40.0,
      "overloadStatus": "NORMAL"
    },
    "inmp441": {
      "dominantFreqHz": 244.14,
      "dominantFrequencyHz": 244.14,
      "spectralCentroidHz": 298.4,
      "spectralEntropy": 0.941,
      "soundLevelDb": 58.2,
      "fftBins": [
        0.052, 0.084, 0.142, 0.210, 0.285, 0.241, 0.180, 0.124,
        0.091, 0.068, 0.054, 0.041, 0.035, 0.028, 0.022, 0.018
      ]
    },
    "power": {
      "batteryVoltage": 4.12,
      "batterySoc": 94.2,
      "solarWatts": 3.84,
      "status": "SOLAR_CHARGING",
      "provenance": "ESTIMATED"
    }
  },
  "predictions": {
    "healthScore": 92.5,
    "riskLevel": "HEALTHY",
    "confidence": 0.88,
    "productivityPrediction": 12.75,
    "harvestReadiness": {
      "extractableHoneyKg": 12.75,
      "cappingPct": 83.5,
      "moisturePct": 17.2,
      "harvestStatus": "ACCUMULATING_NECTAR"
    },
    "recommendation": {
      "en": "Optimal brood nest thermoregulation. Colony operating at physiological harmony.",
      "hi": "ब्रूड तापमान और नमी पूर्णतया संतुलित हैं। सामान्य प्रबंधन जारी रखें।"
    },
    "edgeMetadata": {
      "firmwareVersion": "HoneyChain-ESP32-S3-v4.0",
      "modelArchitecture": "DeepLearning-Multimodal-GRU",
      "provenance": "HEURISTIC_DIAGNOSTICS",
      "diagnosticDisclaimer": "Rule-based bioacoustic threshold decision support. Not a certified clinical laboratory diagnosis."
    }
  }
}
```
