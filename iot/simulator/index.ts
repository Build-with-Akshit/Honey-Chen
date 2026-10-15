import http from "node:http";

/**
 * 🐝 HoneyChain IoT Multi-Hive Telemetry & Edge AI/ML Simulator
 * 
 * Grounded in:
 * - Sensors BOM (~₹1,100): BME280, HX711 + 40kg Load Cell, INMP441 MEMS Mic, TP4056 Solar BMS
 * - Bioacoustic Research (UrBAN / HUnEE-B / IEEE):
 *     170-200 Hz: Nectar Dehydration Wing Fanning (active honey ripening)
 *     200-260 Hz: Queenright Equilibrium Drone (optimal colony harmony)
 *     300-400 Hz: Pre-Swarming Acoustic Surge (scout piping 20-45 min prior)
 *     400-600 Hz: Queenless Distress Piping (queen missing/dead)
 *     Varroa Infestation: Spectral Entropy 0.75-0.95 (harmonic breakdown) + 100-500Hz drop
 * - Physical Scale Dynamics: Weight accumulation curve -> 48h plateau indicator (harvest window)
 * - Edge TinyML: INT8 Quantized Multimodal inference running on ESP32-S3
 * 
 * Transmits both Raw Sensor Telemetry JSON and Edge Prediction JSON via HTTP.
 */

interface SensorBME280 {
  temperatureC: number;
  humidityPct: number;
  barometricPressureHpa: number;
  dewPointC: number;
}

interface SensorHX711 {
  grossWeightKg: number;
  tareOffsetKg: number;
  netHoneyKg: number;
  weightDelta24hKg: number;
  growthRate: "ACCUMULATING" | "PLATEAU" | "DECLINING" | "SWARM_DROP";
}

interface SensorINMP441 {
  samplingRateHz: number;
  dominantFrequencyHz: number;
  spectralEntropy: number;
  spectralCentroidHz: number;
  rmsAmplitudeDb: number;
  bandEnergy100_500HzDb: number;
  modulationFrequencyHz: number;
  acousticPhenotype: "FANNING_DEHYDRATION" | "QUEENRIGHT_HARMONY" | "PRE_SWARM_SURGE" | "QUEENLESS_PIPING" | "VARROA_STRESS_NOISE";
  fftBins: number[];
}

interface SensorPowerBMS {
  batteryVoltageV: number;
  batteryPct: number;
  solarWatts: number;
  chargingStatus: "SOLAR_CHARGING" | "DISCHARGING_BATTERY" | "FLOAT_FULL";
}

interface EdgePrediction {
  healthScore: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  colonyStrength: {
    framesOfBees: number;
    populationEstimate: number;
    broodCoveragePct: number;
  };
  queenStatus: {
    state: "QUEENRIGHT" | "QUEENLESS_PIPING_DETECTED";
    pipingDetected: boolean;
    confidence: number;
  };
  varroaRisk: {
    level: "LOW" | "ELEVATED" | "CRITICAL";
    estimatedPvmi: number; // Percentage of Varroa Mite Infestation
    treatmentRequired: boolean;
    rocAuc: number;
    acousticEntropySignature: string;
  };
  swarming: {
    status: "NORMAL" | "PRE_SWARM_ACOUSTIC_SURGE" | "SWARM_ABSCONDED";
    surgeDetected: boolean;
    riskScorePct: number;
  };
  harvestReadiness: {
    status: "ACCUMULATING_NECTAR" | "DEHYDRATING_FANNING" | "PLATEAU_REACHED_HARVEST_READY";
    plateauConfirmed: boolean;
    estimatedWaxCappingPct: number;
    estimatedMoisturePct: number;
    harvestWindowHours: number;
    extractableHoneyKg: number;
  };
  recommendation: {
    en: string;
    hi: string;
  };
  edgeMetadata: {
    modelArchitecture: string;
    modelSizeBytes: number;
    inferenceLatencyMs: number;
    firmwareVersion: string;
    timestamp: string;
  };
}

interface HiveSimulationProfile {
  hiveCode: string;
  locationName: string;
  scenarioName: string;
  baseTemp: number;
  baseHum: number;
  baseWeight: number;
  basePressure: number;
  baseDominantHz: number;
  baseEntropy: number;
  baseBatteryV: number;
  beeColonyType: string;
  behaviorType: "HARVEST_PLATEAU" | "VARROA_STRESSED" | "SPRING_FORAGING" | "QUEENLESS_DISTRESS" | "SWARM_PREPARATION";
}

// ── Deterministic Hash for Unique Realistic Sensor Baselines ───────────────
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Dynamically derives a unique, physically realistic sensor profile for ANY hive
 * registered in the HoneyChain database (across ANY beekeeper).
 * Ensures every hive gets distinct microclimate, weight, and acoustic signatures.
 */
function deriveHiveProfile(hive: {
  hiveCode: string;
  location?: string;
  flowerSource?: string;
  beeColonyType?: string;
  beekeeper?: { name?: string };
}): HiveSimulationProfile {
  const seed = hashString(hive.hiveCode);
  const seedMod = seed % 100;

  // 1. Biological Behavior Category
  // 45% Harvest Plateau (ready), 35% Spring Foraging (growing), 10% Varroa Stressed, 10% Swarm/Distress
  let behaviorType: HiveSimulationProfile["behaviorType"] = "HARVEST_PLATEAU";
  let scenarioName = "Harvest Ready (Weight Plateau Reached + 88% Capping)";

  if (seedMod < 35) {
    behaviorType = "SPRING_FORAGING";
    scenarioName = `Active Nectar Inflow (${hive.flowerSource || "Floral"} Foraging)`;
  } else if (seedMod < 75) {
    behaviorType = "HARVEST_PLATEAU";
    scenarioName = "Optimal Homeostasis & Capped Honey Plateau";
  } else if (seedMod < 85) {
    behaviorType = "VARROA_STRESSED";
    scenarioName = "Varroa Mite Stress (Elevated Acoustic Spectral Entropy)";
  } else if (seedMod < 92) {
    behaviorType = "QUEENLESS_DISTRESS";
    scenarioName = "Queenless Colony Distress Piping (400-600Hz)";
  } else {
    behaviorType = "SWARM_PREPARATION";
    scenarioName = "Pre-Swarm Acoustic Surge & Cluster Heat";
  }

  // 2. Base Microclimate: Unique per hive (33.8°C to 35.5°C, 58% to 68% RH)
  const tempOffset = ((seed % 15) - 7) * 0.08;
  const baseTemp =
    behaviorType === "VARROA_STRESSED"
      ? Number((32.8 + ((seed % 5) * 0.1)).toFixed(2))
      : behaviorType === "SWARM_PREPARATION"
      ? Number((35.8 + ((seed % 4) * 0.1)).toFixed(2))
      : Number((34.6 + tempOffset).toFixed(2));

  const humOffset = ((seed % 17) - 8) * 0.7;
  const baseHum = Number((63.0 + humOffset).toFixed(1));

  // 3. Base Weight: Distinct for every hive!
  // Harvest Plateau: 38.8 to 44.8 kg (above 38 kg threshold)
  // Foraging: 33.5 to 41.0 kg
  // Stressed/Maturing: 26.5 to 32.5 kg
  let baseWeight = 38.5;
  if (behaviorType === "HARVEST_PLATEAU") {
    baseWeight = Number((38.8 + ((seed % 60) * 0.1)).toFixed(2));
  } else if (behaviorType === "SPRING_FORAGING") {
    baseWeight = Number((33.5 + ((seed % 75) * 0.1)).toFixed(2));
  } else if (behaviorType === "SWARM_PREPARATION") {
    baseWeight = Number((42.0 + ((seed % 40) * 0.1)).toFixed(2));
  } else {
    baseWeight = Number((26.5 + ((seed % 55) * 0.1)).toFixed(2));
  }

  // 4. Bioacoustics: Different Hz and spectral entropy based on UrBAN acoustic research
  let baseDominantHz = 230.0 + ((seed % 25) - 12);
  let baseEntropy = 0.30 + ((seed % 10) * 0.01);

  if (behaviorType === "HARVEST_PLATEAU") {
    baseDominantHz = 182.0 + ((seed % 16) - 8); // 174-190 Hz fanning
    baseEntropy = 0.28 + ((seed % 6) * 0.01);
  } else if (behaviorType === "VARROA_STRESSED") {
    baseDominantHz = 238.0;
    baseEntropy = 0.84 + ((seed % 10) * 0.01);
  } else if (behaviorType === "QUEENLESS_DISTRESS") {
    baseDominantHz = 460.0 + ((seed % 20) - 10);
    baseEntropy = 0.65;
  } else if (behaviorType === "SWARM_PREPARATION") {
    baseDominantHz = 358.0 + ((seed % 14) - 7);
    baseEntropy = 0.56;
  }

  // 5. Battery and Hardware
  const baseBatteryV = Number((4.02 + ((seed % 18) * 0.01)).toFixed(2));
  const loc = hive.location || "Apiary Node";
  const beekeeperInfo = hive.beekeeper?.name ? ` [${hive.beekeeper.name}]` : "";

  return {
    hiveCode: hive.hiveCode,
    locationName: `${loc}${beekeeperInfo}`,
    scenarioName,
    baseTemp,
    baseHum,
    baseWeight,
    basePressure: Number((1012.5 + ((seed % 10) * 0.2)).toFixed(1)),
    baseDominantHz,
    baseEntropy,
    baseBatteryV,
    beeColonyType: hive.beeColonyType || "Apis mellifera",
    behaviorType,
  };
}

// ── Target Hive Scenarios Aligned with Database & Research ────────────────
const FALLBACK_HIVES: HiveSimulationProfile[] = [
  {
    hiveCode: "HIVE-007",
    locationName: "Ganaur Field 4, Sonipat (Haryana)",
    scenarioName: "Harvest Ready (Weight Plateau Reached + 88% Capping)",
    baseTemp: 34.8,
    baseHum: 58.2,
    baseWeight: 38.6,
    basePressure: 1013.2,
    baseDominantHz: 186.0,
    baseEntropy: 0.32,
    baseBatteryV: 4.12,
    beeColonyType: "Apis cerana indica",
    behaviorType: "HARVEST_PLATEAU",
  },
  {
    hiveCode: "HIVE-003",
    locationName: "Sundarbans Bio-Reserve Apiary Node #1",
    scenarioName: "Varroa Mite Infestation (High Acoustic Entropy >= 3% PVMI)",
    baseTemp: 32.8,
    baseHum: 68.5,
    baseWeight: 31.4,
    basePressure: 1011.8,
    baseDominantHz: 238.0,
    baseEntropy: 0.86,
    baseBatteryV: 3.92,
    beeColonyType: "Apis cerana indica",
    behaviorType: "VARROA_STRESSED",
  },
  {
    hiveCode: "Hive-001",
    locationName: "Kangra Valley Apiary Node #2 (Himachal Pradesh)",
    scenarioName: "Peak Spring Nectar Flow (Active Foraging + Weight Gain)",
    baseTemp: 35.1,
    baseHum: 61.0,
    baseWeight: 42.4,
    basePressure: 1014.0,
    baseDominantHz: 224.0,
    baseEntropy: 0.28,
    baseBatteryV: 4.18,
    beeColonyType: "Apis mellifera",
    behaviorType: "SPRING_FORAGING",
  },
  {
    hiveCode: "HC-HIVE-06",
    locationName: "Sonipat Apiary Node, Sector 3 (Haryana)",
    scenarioName: "Queenless Colony Distress (465Hz Piping & Disorganized Flight)",
    baseTemp: 33.2,
    baseHum: 71.0,
    baseWeight: 26.8,
    basePressure: 1012.5,
    baseDominantHz: 465.0,
    baseEntropy: 0.65,
    baseBatteryV: 3.88,
    beeColonyType: "Apis cerana indica",
    behaviorType: "QUEENLESS_DISTRESS",
  },
  {
    hiveCode: "HC-HIVE-08",
    locationName: "Sonipat Apiary Node, Sector 5 (Haryana)",
    scenarioName: "Pre-Swarm Acoustic Surge (365Hz Scout Piping -> Absconding)",
    baseTemp: 35.8,
    baseHum: 64.0,
    baseWeight: 44.8,
    basePressure: 1010.5,
    baseDominantHz: 362.0,
    baseEntropy: 0.58,
    baseBatteryV: 4.05,
    beeColonyType: "Apis mellifera",
    behaviorType: "SWARM_PREPARATION",
  },
  {
    hiveCode: "HC-HIVE-7776",
    locationName: "Shahi Litchi Orchards, Muzaffarpur (Bihar)",
    scenarioName: "High Surplus Accumulation (Litchi Honey Flow + Harvest Ready)",
    baseTemp: 34.6,
    baseHum: 62.0,
    baseWeight: 42.5,
    basePressure: 1013.8,
    baseDominantHz: 215.0,
    baseEntropy: 0.29,
    baseBatteryV: 4.15,
    beeColonyType: "Apis cerana indica",
    behaviorType: "HARVEST_PLATEAU",
  },
  {
    hiveCode: "HC-HIVE-07",
    locationName: "Rai Agro Zone, Sonipat (Haryana)",
    scenarioName: "Multi-Flora Forest Flow (Optimal Maturation)",
    baseTemp: 34.5,
    baseHum: 62.0,
    baseWeight: 39.2,
    basePressure: 1013.0,
    baseDominantHz: 232.0,
    baseEntropy: 0.33,
    baseBatteryV: 4.10,
    beeColonyType: "Apis cerana indica",
    behaviorType: "HARVEST_PLATEAU",
  },
];

// Configuration
const DEFAULT_ENDPOINT =
  process.env.API_ENDPOINT ||
  (process.env.NODE_ENV === "production"
    ? "https://honey-chan.vercel.app/api/iot/readings"
    : "http://localhost:3000/api/iot/readings");
const IOT_DEVICE_KEY = process.env.IOT_DEVICE_KEY || "dev-only-iot-device-key";
const INTERVAL_MS = parseInt(process.env.INTERVAL_MS || "30000", 10);
const PORT = parseInt(process.env.PORT || "8080", 10);

/**
 * Dynamically queries the backend to discover all registered hives across all beekeepers.
 */
async function fetchActiveHivesFromApi(targetUrl: string): Promise<HiveSimulationProfile[] | null> {
  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      headers: {
        "x-device-key": IOT_DEVICE_KEY,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { hives?: any[] };
    if (Array.isArray(data.hives) && data.hives.length > 0) {
      return data.hives.map((h) => deriveHiveProfile(h));
    }
  } catch (err: any) {
    // network or dev fallback
  }
  return null;
}

// ANSI Terminal Colors
const C = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  bgBlack: "\x1b[40m",
};

let globalTick = 0;
const legacySwarmedHives = new Set<string>();
const legacyHiveAccumulatedWeight = new Map<string, number>();

/**
 * Computes realistic dew point from temperature and relative humidity
 */
function calculateDewPoint(tempC: number, humPct: number): number {
  const a = 17.27;
  const b = 237.7;
  const alpha = ((a * tempC) / (b + tempC)) + Math.log(humPct / 100.0);
  return Number(((b * alpha) / (a - alpha)).toFixed(2));
}

/**
 * Synthesizes 8 representative normalized FFT energy bins based on dominant frequency & entropy
 */
function generateFftBins(domHz: number, entropy: number): number[] {
  // 8 bins: [0-100Hz, 100-200Hz, 200-300Hz, 300-400Hz, 400-500Hz, 500-600Hz, 600-800Hz, 800-1000Hz]
  const bins = [0.08, 0.12, 0.15, 0.10, 0.08, 0.06, 0.04, 0.03];
  
  if (domHz >= 150 && domHz < 210) bins[1] = 0.88; // Fanning
  else if (domHz >= 210 && domHz < 280) bins[2] = 0.95; // Equilibrium drone
  else if (domHz >= 280 && domHz < 400) bins[3] = 0.91; // Swarm surge
  else if (domHz >= 400 && domHz < 600) bins[4] = 0.89; // Queenless piping

  // If high entropy (Varroa mite stress), flatten and randomize the spectrum
  return bins.map((v) => {
    const noise = (Math.random() * 0.2 - 0.1) * entropy;
    const finalVal = Math.max(0.02, Math.min(0.99, v * (1 - entropy * 0.5) + noise + entropy * 0.25));
    return Number(finalVal.toFixed(3));
  });
}

/**
 * Simulates real sensor physics and executes Edge TinyML inference for a hive
 */
function buildHiveTelemetry(profile: HiveSimulationProfile, tick: number) {
  const t = tick + profile.hiveCode.charCodeAt(profile.hiveCode.length - 1);
  const microJitter = (Math.random() - 0.5) * 0.08;

  // 1. Microclimate Physics (BME280)
  const tempWave = Math.sin(t * 0.08) * 0.15;
  const humWave = Math.cos(t * 0.08) * 0.8;
  const tempC = Number((profile.baseTemp + tempWave + microJitter).toFixed(2));
  const humPct = Number(Math.max(20, Math.min(95, profile.baseHum + humWave)).toFixed(1));
  const baroHpa = Number((profile.basePressure + Math.sin(t * 0.02) * 0.4).toFixed(1));
  const dewPoint = calculateDewPoint(tempC, humPct);

  // 2. Weight Scale Dynamics (Load Cell 40kg + HX711)
  let currentWeight = profile.baseWeight;
  let growthRate: SensorHX711["growthRate"] = "PLATEAU";
  let weightDelta24h = 0.04;

  if (profile.behaviorType === "SPRING_FORAGING") {
    // Active continuous nectar intake without modulo jump discontinuities
    const prevAcc = legacyHiveAccumulatedWeight.get(profile.hiveCode) || 0.0;
    const newAcc = Math.min(4.5, prevAcc + 0.005);
    legacyHiveAccumulatedWeight.set(profile.hiveCode, newAcc);
    const diurnalGain = Math.max(0, Math.sin(t * 0.1)) * 0.35;
    currentWeight = Number((profile.baseWeight + newAcc + diurnalGain).toFixed(2));
    growthRate = "ACCUMULATING";
    weightDelta24h = 0.85;
  } else if (profile.behaviorType === "SWARM_PREPARATION") {
    // Latched one-time swarm departure event: permanently departs once triggered
    if (tick >= 25) {
      legacySwarmedHives.add(profile.hiveCode);
    }
    const isSwarmed = legacySwarmedHives.has(profile.hiveCode);
    currentWeight = Number((isSwarmed ? profile.baseWeight - 2.65 : profile.baseWeight + Math.sin(t * 0.05) * 0.1).toFixed(2));
    growthRate = isSwarmed ? "SWARM_DROP" : "PLATEAU";
    weightDelta24h = isSwarmed ? -2.65 : 0.08;
  } else if (profile.behaviorType === "HARVEST_PLATEAU") {
    // Weight plateau (stable honey reservoir)
    currentWeight = Number((profile.baseWeight + Math.sin(t * 0.03) * 0.06).toFixed(2));
    growthRate = "PLATEAU";
    weightDelta24h = 0.02;
  } else {
    currentWeight = Number((profile.baseWeight + Math.sin(t * 0.05) * 0.1).toFixed(2));
    growthRate = "DECLINING";
    weightDelta24h = -0.05;
  }

  const tareWeight = 18.5;
  const netHoneyKg = Number(Math.max(0, currentWeight - tareWeight).toFixed(2));

  // 3. Bioacoustics Physics (INMP441 MEMS Microphone via I2S)
  let domHz = profile.baseDominantHz + Math.sin(t * 0.15) * 3.5;
  let entropy = profile.baseEntropy + (Math.random() - 0.5) * 0.03;
  let rmsDb = 68.0 + Math.sin(t * 0.1) * 2.5;
  let centroidHz = domHz * 1.18;
  let band100_500Db = -14.5;
  let modHz = 18.2;
  let phenotype: SensorINMP441["acousticPhenotype"] = "QUEENRIGHT_HARMONY";

  if (profile.behaviorType === "HARVEST_PLATEAU") {
    phenotype = "FANNING_DEHYDRATION";
    domHz = 185.0 + Math.sin(t * 0.1) * 2.0; // 170-200 Hz wing ventilation
    rmsDb = 71.5;
    entropy = 0.31;
  } else if (profile.behaviorType === "VARROA_STRESSED") {
    phenotype = "VARROA_STRESSED_NOISE";
    entropy = Number(Math.max(0.78, Math.min(0.95, profile.baseEntropy + (Math.random() - 0.5) * 0.04)).toFixed(3));
    band100_500Db = -19.8; // Loss of intensity in 100-500Hz band
    modHz = 6.4; // Slower 0-10Hz dynamics (lethargic colony)
    centroidHz = 310.0;
  } else if (profile.behaviorType === "QUEENLESS_DISTRESS") {
    phenotype = "QUEENLESS_PIPING";
    domHz = 465.0 + Math.sin(t * 0.2) * 8.0; // 400-600 Hz harmonic piping
    rmsDb = 73.0;
    entropy = 0.64;
  } else if (profile.behaviorType === "SWARM_PREPARATION") {
    phenotype = "PRE_SWARM_SURGE";
    domHz = 362.0 + Math.sin(t * 0.15) * 5.0; // 300-400 Hz pre-swarm surge
    rmsDb = 74.8;
  }

  const fftBins = generateFftBins(domHz, entropy);

  // 4. Power Subsystem (TP4056 Solar BMS)
  const hour = new Date().getHours();
  const isSunlight = hour >= 6 && hour <= 18;
  const solarWatts = isSunlight ? Number((3.2 + Math.sin(t * 0.05) * 0.8).toFixed(2)) : 0.0;
  const battV = Number((profile.baseBatteryV + (isSunlight ? 0.04 : -0.04)).toFixed(2));
  const batteryPct = Math.round(Math.max(10, Math.min(100, ((battV - 3.6) / (4.2 - 3.6)) * 100)));

  // 5. Bee Entrance Activity (0.0 to 1.0)
  let beeActivity = 0.85;
  if (profile.behaviorType === "SPRING_FORAGING") beeActivity = 0.94;
  else if (profile.behaviorType === "SWARM_PREPARATION") beeActivity = 0.98;
  else if (profile.behaviorType === "VARROA_STRESSED") beeActivity = 0.52;
  else if (profile.behaviorType === "QUEENLESS_DISTRESS") beeActivity = 0.44;
  else beeActivity = 0.88;

  // ── 6. Edge TinyML Multimodal Inference (ESP32-S3 INT8 Model) ───────────
  let healthScore = 90;
  let riskLevel: EdgePrediction["riskLevel"] = "LOW";
  let queenState: EdgePrediction["queenStatus"]["state"] = "QUEENRIGHT";
  let varroaLevel: EdgePrediction["varroaRisk"]["level"] = "LOW";
  let varroaPvmi = 1.1;
  let swarmState: EdgePrediction["swarming"]["status"] = "NORMAL";
  let harvestStatus: EdgePrediction["harvestReadiness"]["status"] = "ACCUMULATING_NECTAR";
  let recEn = "Colony operating at optimal physiological harmony. Continue standard inspection schedule.";
  let recHi = "कॉलोनी उत्तम स्वास्थ्य में है। सामान्य निरीक्षण कार्यक्रम जारी रखें।";

  if (profile.behaviorType === "HARVEST_PLATEAU") {
    healthScore = 95;
    riskLevel = "LOW";
    harvestStatus = "PLATEAU_REACHED_HARVEST_READY";
    recEn = `Weight plateau reached (stable at ${currentWeight} kg for 48h). Active 185Hz fanning confirms moisture <18% & white wax capping ~88%. Ready for scientific harvest!`;
    recHi = `वजन स्थिर है (${currentWeight} किलो, 48 घंटे से)। पंखों की 185Hz फड़कन से नमी 18% से कम हो चुकी है और 88% कैपिंग पूर्ण है। वैज्ञानिक निष्कर्षण शुरू करें!`;
  } else if (profile.behaviorType === "VARROA_STRESSED") {
    healthScore = 52;
    riskLevel = "HIGH";
    varroaLevel = "CRITICAL";
    varroaPvmi = 4.8; // Exceeds 3% treatment threshold
    recEn = `High acoustic entropy (${entropy}) and 100-500Hz energy attenuation indicate critical Varroa infestation (PVMI ~4.8% >= 3% threshold). Trigger Formic Acid / Thymol treatment immediately!`;
    recHi = `उच्च ध्वनिक एन्ट्रॉपी (${entropy}) और 100-500Hz तीव्रता में गिरावट वरोआ माइट के गंभीर संक्रमण (4.8%) का संकेत देती है। तुरंत फॉर्मिक एसिड या थाइमोल उपचार शुरू करें!`;
  } else if (profile.behaviorType === "QUEENLESS_DISTRESS") {
    healthScore = 46;
    riskLevel = "CRITICAL";
    queenState = "QUEENLESS_PIPING_DETECTED";
    recEn = `Queenless distress piping detected at ${Math.round(domHz)}Hz. Brood temperature dropped to ${tempC}°C. Introduce newly mated queen cage or test frame immediately.`;
    recHi = `${Math.round(domHz)}Hz पर रानी-विहीन संकट पाइपिंग की पहचान हुई है। तापमान गिरकर ${tempC}°C हो गया है। तुरंत नई रानी मक्खी का पिंजरा लगाएं।`;
  } else if (profile.behaviorType === "SWARM_PREPARATION") {
    const isDeparted = growthRate === "SWARM_DROP";
    healthScore = isDeparted ? 58 : 72;
    riskLevel = isDeparted ? "HIGH" : "MEDIUM";
    swarmState = isDeparted ? "SWARM_ABSCONDED" : "PRE_SWARM_ACOUSTIC_SURGE";
    recEn = isDeparted
      ? `Swarm absconding event confirmed! Sudden weight drop of -2.65 kg detected. Deploy swarm trap box immediately.`
      : `Pre-swarming acoustic surge (${Math.round(domHz)}Hz) detected. Colony congestion high. Inspect supers for swarm queen cells.`;
    recHi = isDeparted
      ? `झुंड भागने (Swarm absconding) की पुष्टि! अचानक 2.65 किलो वजन कम हुआ। तुरंत नया खाली बॉक्स लगाकर झुंड को पकड़ें।`
      : `झुंड उड़ने से पहले की पूर्व-चेतावनी (${Math.round(domHz)}Hz)। तुरंत सुपर बॉक्स का निरीक्षण करें और क्वीन सेल्स हटाएं।`;
  } else if (profile.behaviorType === "SPRING_FORAGING") {
    healthScore = 98;
    riskLevel = "LOW";
    harvestStatus = "ACCUMULATING_NECTAR";
    recEn = `Vigorous foraging flow in progress (+${weightDelta24h} kg/day). Brood nest temperature rock-solid at ${tempC}°C. Honey supers filling rapidly.`;
    recHi = `तीव्र पराग व मकरंद संचय जारी है (+${weightDelta24h} किलो/दिन)। तापमान ${tempC}°C पर आदर्श है। सुपर बॉक्स तेजी से भर रहे हैं।`;
  }

  // Construct Structured Raw Data
  const rawData = {
    bme280: {
      temperatureC: tempC,
      humidityPct: humPct,
      barometricPressureHpa: baroHpa,
      dewPointC: dewPoint,
    } as SensorBME280,
    hx711: {
      grossWeightKg: currentWeight,
      tareOffsetKg: tareWeight,
      netHoneyKg: netHoneyKg,
      weightDelta24hKg: weightDelta24h,
      growthRate,
    } as SensorHX711,
    inmp441: {
      samplingRateHz: 16000,
      dominantFrequencyHz: Number(domHz.toFixed(1)),
      spectralEntropy: Number(entropy.toFixed(3)),
      spectralCentroidHz: Number(centroidHz.toFixed(1)),
      rmsAmplitudeDb: Number(rmsDb.toFixed(1)),
      bandEnergy100_500HzDb: Number(band100_500Db.toFixed(1)),
      modulationFrequencyHz: Number(modHz.toFixed(1)),
      acousticPhenotype: phenotype,
      fftBins,
    } as SensorINMP441,
    powerBms: {
      batteryVoltageV: battV,
      batteryPct,
      solarWatts,
      chargingStatus: isSunlight ? "SOLAR_CHARGING" : "DISCHARGING_BATTERY",
    } as SensorPowerBMS,
  };

  // Construct Structured Edge Predictions
  const predictions: EdgePrediction = {
    healthScore,
    riskLevel,
    colonyStrength: {
      framesOfBees: Number((Math.min(10, Math.max(4, netHoneyKg / 2.2 + 4))).toFixed(1)),
      populationEstimate: Math.round(healthScore * 310),
      broodCoveragePct: Math.round(healthScore * 0.92),
    },
    queenStatus: {
      state: queenState,
      pipingDetected: queenState === "QUEENLESS_PIPING_DETECTED",
      confidence: 0.96,
    },
    varroaRisk: {
      level: varroaLevel,
      estimatedPvmi: varroaPvmi,
      treatmentRequired: varroaPvmi >= 3.0,
      rocAuc: 0.874,
      acousticEntropySignature: varroaLevel === "CRITICAL" ? "CHAOTIC_DISORDER" : "HEALTHY_HARMONIC",
    },
    swarming: {
      status: swarmState,
      surgeDetected: swarmState !== "NORMAL",
      riskScorePct: swarmState === "NORMAL" ? 6 : swarmState === "PRE_SWARM_ACOUSTIC_SURGE" ? 82 : 99,
    },
    harvestReadiness: {
      status: harvestStatus,
      plateauConfirmed: harvestStatus === "PLATEAU_REACHED_HARVEST_READY",
      estimatedWaxCappingPct: harvestStatus === "PLATEAU_REACHED_HARVEST_READY" ? 88.5 : 42.0,
      estimatedMoisturePct: harvestStatus === "PLATEAU_REACHED_HARVEST_READY" ? 17.4 : 22.1,
      harvestWindowHours: harvestStatus === "PLATEAU_REACHED_HARVEST_READY" ? 48 : 0,
      extractableHoneyKg: Number(Math.max(0, netHoneyKg * 0.85).toFixed(1)),
    },
    recommendation: {
      en: recEn,
      hi: recHi,
    },
    edgeMetadata: {
      modelArchitecture: "UrBAN-TinyML-INT8-Multimodal",
      modelSizeBytes: 1845000,
      inferenceLatencyMs: 16,
      firmwareVersion: "HoneyChain-ESP32-S3-v2.4",
      timestamp: new Date().toISOString(),
    },
  };

  // Harmonized Payload matching /api/iot/readings
  return {
    hiveCode: profile.hiveCode,
    temperature: tempC,
    humidity: humPct,
    weight: currentWeight,
    beeActivity: Number(beeActivity.toFixed(2)),
    battery: batteryPct,
    rawData,
    predictions,
  };
}

/**
 * Sends simulated telemetry + edge prediction payload to the HoneyChain backend
 */
async function transmitTelemetry(profile: HiveSimulationProfile, targetUrl: string) {
  const payload = buildHiveTelemetry(profile, globalTick);
  const startMs = Date.now();

  try {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-device-key": IOT_DEVICE_KEY,
      },
      body: JSON.stringify(payload),
    });

    const latency = Date.now() - startMs;
    const isSuccess = res.ok;
    const statusText = `${res.status} ${res.statusText}`;

    // Format Console Output
    const p = payload.predictions;
    const r = payload.rawData;
    const riskColor =
      p.riskLevel === "LOW" ? C.green : p.riskLevel === "MEDIUM" ? C.yellow : C.red;

    console.log(
      `${C.bright}${C.cyan}[${new Date().toLocaleTimeString()}]${C.reset} ` +
      `${C.bright}${payload.hiveCode.padEnd(11)}${C.reset} | ` +
      `Temp: ${C.yellow}${payload.temperature.toFixed(1)}°C${C.reset} ` +
      `Hum: ${C.blue}${payload.humidity.toFixed(0)}%${C.reset} ` +
      `Wt: ${C.magenta}${payload.weight.toFixed(1)}kg${C.reset} | ` +
      `Audio: ${C.cyan}${r.inmp441.dominantFrequencyHz.toFixed(0)}Hz${C.reset} (Entropy: ${r.inmp441.spectralEntropy < 0.5 ? C.green : C.red}${r.inmp441.spectralEntropy.toFixed(2)}${C.reset}) | ` +
      `Health: ${riskColor}${p.healthScore}/100 [${p.riskLevel}]${C.reset} ` +
      `HTTP: ${isSuccess ? C.green + statusText : C.red + statusText}${C.reset} (${latency}ms)`
    );

    // Detail Line
    let statusBadge = "";
    if (p.harvestReadiness.status === "PLATEAU_REACHED_HARVEST_READY") {
      statusBadge = `${C.bgBlack}${C.green}🍯 [HARVEST READY: Plateau Confirmed (48h Window | Net: ${r.hx711.netHoneyKg}kg)]${C.reset}`;
    } else if (p.varroaRisk.level === "CRITICAL") {
      statusBadge = `${C.bgBlack}${C.red}🦠 [VARROA TREATMENT ALERT: PVMI ${p.varroaRisk.estimatedPvmi}% >= 3% Threshold!]${C.reset}`;
    } else if (p.queenStatus.state === "QUEENLESS_PIPING_DETECTED") {
      statusBadge = `${C.bgBlack}${C.red}👑 [CRITICAL: Queenless Distress Piping Detected (${r.inmp441.dominantFrequencyHz}Hz)]${C.reset}`;
    } else if (p.swarming.status !== "NORMAL") {
      statusBadge = `${C.bgBlack}${C.yellow}⚠️ [SWARM ALERT: ${p.swarming.status}]${C.reset}`;
    } else {
      statusBadge = `${C.dim}🌿 [Normal Foraging: ${r.hx711.growthRate} (+${r.hx711.weightDelta24hKg}kg/24h)]${C.reset}`;
    }

    console.log(`   └─ ${statusBadge}`);
    console.log(`   └─ ${C.dim}Advisory: ${p.recommendation.en}${C.reset}\n`);

    return { success: isSuccess, code: payload.hiveCode, latency };
  } catch (err: any) {
    console.log(
      `${C.red}[FAILED]${C.reset} ${payload.hiveCode} -> Could not reach ${targetUrl}: ${err.message}`
    );
    return { success: false, code: payload.hiveCode, latency: 0 };
  }
}

/**
 * Main Simulator Runner: Multi-Beekeeper Dynamic Staggered Fleet
 */
async function main() {
  const args = process.argv.slice(2);
  const isBurstMode = args.includes("--burst") || args.includes("-b");
  const targetHiveArg = args.find((a) => a.startsWith("--hive="))?.split("=")[1];

  console.log(`\n${C.bright}${C.yellow}══════════════════════════════════════════════════════════════════════════════${C.reset}`);
  console.log(`${C.bright}${C.green}🐝 HoneyChain Dynamic Multi-Beekeeper IoT Fleet Simulator (v2.5)${C.reset}`);
  console.log(`${C.dim}Sensors: BME280 + Load Cell HX711 + INMP441 MEMS Mic + TP4056 Solar BMS + UrBAN TinyML${C.reset}`);
  console.log(`${C.yellow}══════════════════════════════════════════════════════════════════════════════${C.reset}`);
  console.log(`📡 Ingestion Target : ${C.cyan}${DEFAULT_ENDPOINT}${C.reset}`);
  console.log(`🔐 Device API Key   : ${C.dim}${IOT_DEVICE_KEY}${C.reset}`);

  // Fetch initial fleet of hives from database across all beekeepers!
  let hivesToRun = await fetchActiveHivesFromApi(DEFAULT_ENDPOINT);
  if (!hivesToRun || hivesToRun.length === 0) {
    console.log(`${C.yellow}⚠️ Could not connect to API or no hives returned. Using default apiary profiles.${C.reset}`);
    hivesToRun = FALLBACK_HIVES;
  } else {
    console.log(`${C.bright}${C.green}✅ Discovered ${hivesToRun.length} live registered hives across all beekeeper accounts!${C.reset}`);
  }

  if (targetHiveArg) {
    hivesToRun = hivesToRun.filter(
      (h) => h.hiveCode.toLowerCase() === targetHiveArg.toLowerCase()
    );
    if (hivesToRun.length === 0) {
      console.error(`❌ Hive code '${targetHiveArg}' not found in simulation profiles.`);
      process.exit(1);
    }
  }

  console.log(`⏱️ Base Interval    : ${INTERVAL_MS}ms (Staggered independent transmissions per node)`);
  console.log(`🏠 Active Fleet (${hivesToRun.length} Hives across apiaries):`);
  hivesToRun.forEach((h) => {
    console.log(`   • ${C.bright}${h.hiveCode.padEnd(14)}${C.reset} | ${h.locationName} -> ${C.cyan}${h.scenarioName}${C.reset} [Base Wt: ${h.baseWeight}kg]`);
  });
  console.log(`──────────────────────────────────────────────────────────────────────────────\n`);

  if (isBurstMode) {
    console.log(`🚀 Executing single synchronous burst cycle across all ${hivesToRun.length} hives...\n`);
    for (const hive of hivesToRun) {
      await transmitTelemetry(hive, DEFAULT_ENDPOINT);
    }
    console.log(`${C.bright}${C.green}✅ Burst test cycle completed successfully.${C.reset}\n`);
    process.exit(0);
  }

  // ── Start HTTP Health & Status Web Service (Render Free Tier Web Service Binding) ──
  let lastTransmittedHive = "";
  const healthServer = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify(
        {
          status: "ONLINE",
          service: "HoneyChain 24/7 Virtual ESP32 Fleet Gateway",
          version: "2.5.0",
          uptimeSeconds: Math.floor(process.uptime()),
          globalTick,
          intervalMs: INTERVAL_MS,
          targetEndpoint: DEFAULT_ENDPOINT,
          activeHivesCount: hivesToRun.length,
          lastTransmittedHive,
          hives: hivesToRun.map((h) => ({
            code: h.hiveCode,
            location: h.locationName,
            scenario: h.scenarioName,
            behavior: h.behaviorType,
            baseWeightKg: h.baseWeight,
            baseTempC: h.baseTemp,
          })),
          timestamp: new Date().toISOString(),
        },
        null,
        2
      )
    );
  });

  healthServer.listen(PORT, "0.0.0.0", () => {
    console.log(
      `${C.bright}${C.green}🌐 Cloud Health Server listening on http://0.0.0.0:${PORT} (Render Free Tier Ready)${C.reset}`
    );
  });

  // Continuous Staggered Multi-Beekeeper Streaming Loop
  // Each hive transmits at its own distinct timestamp with natural network jitter
  let discoveryCounter = 0;

  while (true) {
    globalTick++;
    discoveryCounter++;

    // Every 5 cycles (~3-5 minutes), refresh hive list from DB to pick up any newly registered hives!
    if (discoveryCounter >= 5) {
      discoveryCounter = 0;
      const refreshed = await fetchActiveHivesFromApi(DEFAULT_ENDPOINT);
      if (refreshed && refreshed.length > 0) {
        if (targetHiveArg) {
          hivesToRun = refreshed.filter((h) => h.hiveCode.toLowerCase() === targetHiveArg.toLowerCase());
        } else {
          hivesToRun = refreshed;
        }
      }
    }

    // Staggered interval between each hive transmission (e.g. 3.5 to 8 seconds)
    // Avoids sending all hives at the same time and simulates individual real ESP32 boards!
    const delayPerHive = Math.max(3500, Math.min(10000, Math.floor(INTERVAL_MS / Math.max(1, hivesToRun.length))));

    for (let i = 0; i < hivesToRun.length; i++) {
      const hive = hivesToRun[i];
      lastTransmittedHive = hive.hiveCode;
      await transmitTelemetry(hive, DEFAULT_ENDPOINT);

      // Realistic physical network jitter between individual ESP32s
      if (i < hivesToRun.length - 1) {
        const jitter = Math.floor(Math.random() * 800 - 400); // +/- 400ms jitter
        await new Promise((r) => setTimeout(r, Math.max(2000, delayPerHive + jitter)));
      }
    }

    // Small breather between full fleet cycles
    await new Promise((r) => setTimeout(r, Math.max(3000, delayPerHive)));
  }
}

main().catch((e) => {
  console.error("Fatal simulator error:", e);
  process.exit(1);
});
