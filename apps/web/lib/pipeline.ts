import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

// ── Alert Store (JSON file for prototype) ───────────────────────────
const ALERTS_DIR = path.join(process.cwd(), ".data");
const ALERTS_FILE = path.join(ALERTS_DIR, "alerts.json");

export interface HiveAlert {
  id: string;
  hiveId: number;
  hiveCode: string;
  type: "TEMPERATURE_HIGH" | "TEMPERATURE_LOW" | "HUMIDITY_HIGH" | "HUMIDITY_LOW" | "ACTIVITY_LOW" | "BATTERY_LOW" | "HEALTH_CRITICAL" | "HEALTH_AT_RISK" | "SWARM_RISK";
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  sensorData: {
    temperature?: number;
    humidity?: number;
    weight?: number;
    beeActivity?: number;
    battery?: number;
  };
  healthScore?: number;
  riskLevel?: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
  createdAt: string;
}

function ensureAlertsDir() {
  if (!fs.existsSync(ALERTS_DIR)) {
    fs.mkdirSync(ALERTS_DIR, { recursive: true });
  }
}

function readAlerts(): HiveAlert[] {
  try {
    ensureAlertsDir();
    if (!fs.existsSync(ALERTS_FILE)) return [];
    const raw = fs.readFileSync(ALERTS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeAlerts(alerts: HiveAlert[]) {
  try {
    ensureAlertsDir();
    // Keep only last 200 alerts
    const trimmed = alerts.slice(-200);
    fs.writeFileSync(ALERTS_FILE, JSON.stringify(trimmed, null, 2));
  } catch (err) {
    // Silently ignore in read-only / serverless environments
  }
}

// ── Threshold Rules ─────────────────────────────────────────────────
interface ThresholdRule {
  metric: "temperature" | "humidity" | "beeActivity" | "battery";
  check: (value: number) => boolean;
  type: HiveAlert["type"];
  severity: HiveAlert["severity"];
  title: string;
  message: (value: number) => string;
}

const THRESHOLD_RULES: ThresholdRule[] = [
  // Temperature (Biological Brood Nest Limits)
  {
    metric: "temperature",
    check: (t) => t > 38.0,
    type: "TEMPERATURE_HIGH",
    severity: "CRITICAL",
    title: "Critical: Hive Overheating",
    message: (t) => `Brood temperature reached ${t}\u00B0C (critical threshold: 38\u00B0C). Risk of colony absconding or comb melt.`,
  },
  {
    metric: "temperature",
    check: (t) => t > 36.2 && t <= 38.0,
    type: "TEMPERATURE_HIGH",
    severity: "WARNING",
    title: "Warning: High Temperature",
    message: (t) => `Brood temperature at ${t}\u00B0C (target: 34.4\u00B0C - 35.4\u00B0C). Colony actively fanning.`,
  },
  {
    metric: "temperature",
    check: (t) => t < 31.5,
    type: "TEMPERATURE_LOW",
    severity: "WARNING",
    title: "Warning: Low Temperature",
    message: (t) => `Brood temperature dropped to ${t}\u00B0C (threshold: 31.5\u00B0C). Risk of brood chilling and mortality.`,
  },
  // Humidity
  {
    metric: "humidity",
    check: (h) => h > 80.0,
    type: "HUMIDITY_HIGH",
    severity: "WARNING",
    title: "Warning: High Humidity",
    message: (h) => `Relative humidity reached ${h}% (threshold: 80%). Elevated condensation and chalkbrood risk.`,
  },
  {
    metric: "humidity",
    check: (h) => h < 38.0,
    type: "HUMIDITY_LOW",
    severity: "INFO",
    title: "Info: Low Humidity",
    message: (h) => `Relative humidity dropped to ${h}%. Larval food may desiccate quickly.`,
  },
  // Bee Activity (Evaluated in daylight context)
  {
    metric: "beeActivity",
    check: (a) => a < 0.15,
    type: "ACTIVITY_LOW",
    severity: "CRITICAL",
    title: "Critical: Very Low Flight Activity",
    message: (a) => `Entrance flight activity suppressed at ${(a * 100).toFixed(0)}%. Inspect for queen failure or weakness.`,
  },
  {
    metric: "beeActivity",
    check: (a) => a < 0.35 && a >= 0.15,
    type: "ACTIVITY_LOW",
    severity: "WARNING",
    title: "Warning: Reduced Forager Traffic",
    message: (a) => `Foraging flight traffic reduced at ${(a * 100).toFixed(0)}%. Monitor hive entrance.`,
  },
  // Battery
  {
    metric: "battery",
    check: (b) => b < 15,
    type: "BATTERY_LOW",
    severity: "WARNING",
    title: "Warning: IoT Sensor Battery Low",
    message: (b) => `Sensor Li-Ion battery at ${b}%. Solar recharge or battery swap needed.`,
  },
];

// ── Pipeline: Analyze Reading & Generate Alerts ─────────────────────
export async function runPipeline(
  hiveId: number,
  reading: {
    temperature: number;
    humidity: number;
    weight: number;
    beeActivity: number;
    battery: number;
  },
  source: string = "ESP32_HARDWARE",
  skipPredictionSave: boolean = false
): Promise<{ alerts: HiveAlert[]; prediction: any }> {
  // 1. Get hive info
  const hive = await prisma.hive.findUnique({ where: { id: hiveId } });
  if (!hive) return { alerts: [], prediction: null };

  // 2. Run inline biological AI analysis
  const temp = reading.temperature;
  const hum = reading.humidity;
  const act = reading.beeActivity;

  let score = 98;
  if (temp < 33.0) score -= Math.min(30, (33.0 - temp) * 10);
  else if (temp > 36.0) score -= Math.min(30, (temp - 36.0) * 12);
  if (hum > 75) score -= Math.min(15, (hum - 75) * 1.5);
  else if (hum < 40) score -= Math.min(10, (40 - hum) * 1.0);
  if (act < 0.20) score -= 15;
  score = Math.max(15, Math.min(99, Math.round(score)));

  const riskLevel = score >= 88 ? "LOW" : score >= 72 ? "MEDIUM" : score >= 50 ? "HIGH" : "CRITICAL";

  // 3. Save prediction to DB only if edgePrediction was not already saved
  let prediction: any = null;
  if (!skipPredictionSave) {
    try {
      prediction = await prisma.aiPrediction.create({
        data: {
          hive: { connect: { id: hive.id } },
          healthScore: score,
          riskLevel,
          productivityPrediction: Math.max(0, (reading.weight - 22) * 0.85),
          productivityConfidence: 0.90,
          predictionWindowDays: 7,
          explanation: JSON.stringify({
            source,
            note: `Auto-analysis: temp=${temp}°C, humidity=${hum}%, activity=${act}`,
          }),
          recommendation: score >= 88
            ? "Maintain standard inspection schedule. Optimal brood thermoregulation."
            : score >= 72
              ? "Monitor conditions closely. Check for signs of thermal stress."
              : "Immediate inspection recommended. Check queen status and honey stores.",
        },
      });
    } catch (dbError) {
      console.warn("[Pipeline] Failed to save prediction:", dbError);
    }
  } else {
    prediction = { healthScore: score, riskLevel };
  }

  // 4. Generate threshold-based alerts (strictly matching metric type)
  const newAlerts: HiveAlert[] = [];
  for (const rule of THRESHOLD_RULES) {
    const val = reading[rule.metric];
    if (typeof val === "number" && Number.isFinite(val) && rule.check(val)) {
      newAlerts.push({
        id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        hiveId: hive.id,
        hiveCode: hive.hiveCode,
        type: rule.type,
        severity: rule.severity,
        title: rule.title,
        message: rule.message(val),
        sensorData: { ...reading },
        healthScore: score,
        riskLevel,
        acknowledged: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  // 5. AI risk-based alerts
  if (riskLevel === "CRITICAL") {
    newAlerts.push({
      id: `alert-${Date.now()}-critical-health`,
      hiveId: hive.id,
      hiveCode: hive.hiveCode,
      type: "HEALTH_CRITICAL",
      severity: "CRITICAL",
      title: "Critical: Hive Health Score Dangerously Low",
      message: `AI health score dropped to ${score}/100. Risk level: CRITICAL. Immediate intervention required.`,
      sensorData: { ...reading },
      healthScore: score,
      riskLevel,
      acknowledged: false,
      createdAt: new Date().toISOString(),
    });
  } else if (riskLevel === "HIGH") {
    newAlerts.push({
      id: `alert-${Date.now()}-at-risk-health`,
      hiveId: hive.id,
      hiveCode: hive.hiveCode,
      type: "HEALTH_AT_RISK",
      severity: "WARNING",
      title: "Warning: Hive Health At Risk",
      message: `AI health score at ${score}/100. Risk level: HIGH. Schedule inspection.`,
      sensorData: { ...reading },
      healthScore: score,
      riskLevel,
      acknowledged: false,
      createdAt: new Date().toISOString(),
    });
  }

  // 6. Swarm risk detection (weight drop + high activity)
  if (reading.weight < 25 && reading.beeActivity > 0.8) {
    newAlerts.push({
      id: `alert-${Date.now()}-swarm-risk`,
      hiveId: hive.id,
      hiveCode: hive.hiveCode,
      type: "SWARM_RISK",
      severity: "WARNING",
      title: "Warning: Possible Swarm Event",
      message: `Low hive weight (${reading.weight}kg) combined with high bee activity (${(reading.beeActivity * 100).toFixed(0)}%) suggests possible swarming.`,
      sensorData: { ...reading },
      healthScore: score,
      riskLevel,
      acknowledged: false,
      createdAt: new Date().toISOString(),
    });
  }

  // 7. Persist alerts
  if (newAlerts.length > 0) {
    const existing = readAlerts();
    writeAlerts([...existing, ...newAlerts]);
    console.log(`[Pipeline] Hive ${hive.hiveCode}: ${newAlerts.length} alert(s) generated (score: ${score}, risk: ${riskLevel})`);
  }

  // 8. Update hive status based on pipeline result
  const hiveStatus = riskLevel === "CRITICAL" ? "CRITICAL" : riskLevel === "HIGH" ? "WARNING" : "ACTIVE";
  if (hive.status !== hiveStatus) {
    await prisma.hive.update({
      where: { id: hive.id },
      data: { status: hiveStatus },
    });
  }

  return { alerts: newAlerts, prediction };
}

// ── Alert Management ────────────────────────────────────────────────
export function getAlerts(options?: {
  hiveId?: number;
  severity?: string;
  acknowledged?: boolean;
  limit?: number;
}): HiveAlert[] {
  let alerts = readAlerts();

  if (options?.hiveId !== undefined) {
    alerts = alerts.filter((a) => a.hiveId === options.hiveId);
  }
  if (options?.severity) {
    alerts = alerts.filter((a) => a.severity === options.severity);
  }
  if (options?.acknowledged !== undefined) {
    alerts = alerts.filter((a) => a.acknowledged === options.acknowledged);
  }

  alerts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (options?.limit) {
    alerts = alerts.slice(0, options.limit);
  }

  return alerts;
}

export function acknowledgeAlert(alertId: string): boolean {
  const alerts = readAlerts();
  const alert = alerts.find((a) => a.id === alertId);
  if (!alert) return false;
  alert.acknowledged = true;
  alert.acknowledgedAt = new Date().toISOString();
  writeAlerts(alerts);
  return true;
}

export function acknowledgeAllAlerts(): number {
  const alerts = readAlerts();
  let count = 0;
  const now = new Date().toISOString();
  for (const alert of alerts) {
    if (!alert.acknowledged) {
      alert.acknowledged = true;
      alert.acknowledgedAt = now;
      count++;
    }
  }
  writeAlerts(alerts);
  return count;
}

export function getUnacknowledgedCount(): number {
  return readAlerts().filter((a) => !a.acknowledged).length;
}
