"""
🐝 HoneyChain Persistent Intelligent Hive Simulator (FastAPI v2.4.0)
---------------------------------------------------------------------
Production-grade, asynchronous bio-physical digital twin simulator with:
- SQLite persistence (`simulator.db`) for twins, simulated clocks, SOC, and sessions.
- Per-hive `asyncio.Lock` to eliminate race conditions between start, stop, and transmits.
- Constant-time HMAC authentication comparison (`hmac.compare_digest`).
- Robust hostname parsing for production safety guards.
- Per-hive error isolation in background simulation loops.
- Clean graceful shutdown with task cancellation awaiting.
"""

import os
import sys
import json
import time
import hmac
import sqlite3
import asyncio
import requests
from urllib.parse import urlparse, urljoin
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List
from fastapi import FastAPI, Header, HTTPException, Depends, status, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from contextlib import asynccontextmanager

try:
    from .engine import HiveDigitalTwin, MODELS_READY
except ImportError:
    from engine import HiveDigitalTwin, MODELS_READY

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

# ─── Configuration & Security Defaults ──────────────────────────────────────
API_ENDPOINT = os.getenv("API_ENDPOINT", "http://localhost:3000/api/iot/readings")
IOT_DEVICE_KEY = os.getenv("IOT_DEVICE_KEY", "dev-only-iot-device-key")
SIMULATOR_API_KEY = os.getenv("SIMULATOR_API_KEY", IOT_DEVICE_KEY)
ALLOW_PRODUCTION_INGESTION = os.getenv("ALLOW_PRODUCTION_INGESTION", "false").lower() == "true"
INTERVAL_SECONDS = int(os.getenv("INTERVAL_SECONDS", "900"))
SIMULATION_STEP_SECONDS = int(os.getenv("SIMULATION_STEP_SECONDS", "900"))
CADENCE_SLEEP_SECONDS = int(os.getenv("CADENCE_SLEEP_SECONDS", str(INTERVAL_SECONDS)))
DATA_DIR = os.getenv("DATA_DIR", ".")

# Ensure DATA_DIR exists
os.makedirs(DATA_DIR, exist_ok=True)
DB_PATH = os.path.join(DATA_DIR, "simulator.db")

# ─── SQLite Persistence Layer ───────────────────────────────────────────────
def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes tables for sessions and digital twin states."""
    with get_db_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                hive_code TEXT PRIMARY KEY,
                desired_state TEXT NOT NULL,
                runtime_state TEXT NOT NULL,
                is_active INTEGER NOT NULL,
                behavior_type TEXT,
                last_successful_send TEXT,
                consecutive_failures INTEGER NOT NULL,
                last_error TEXT,
                total_readings_sent INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS twins (
                hive_code TEXT PRIMARY KEY,
                twin_data TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
        conn.commit()

def save_session_db(sess: Dict[str, Any]):
    with get_db_connection() as conn:
        conn.execute("""
            INSERT OR REPLACE INTO sessions (
                hive_code, desired_state, runtime_state, is_active,
                behavior_type, last_successful_send, consecutive_failures,
                last_error, total_readings_sent, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            sess["hive_code"], sess["desired_state"], sess["runtime_state"],
            1 if sess.get("is_active") else 0, sess.get("behavior_type"),
            sess.get("last_successful_send"), sess.get("consecutive_failures", 0),
            sess.get("last_error"), sess.get("total_readings_sent", 0),
            sess.get("created_at"), sess.get("updated_at")
        ))
        conn.commit()

def save_twin_db(hive_code: str, twin: HiveDigitalTwin):
    data_str = json.dumps(twin.to_dict())
    now_iso = datetime.now(timezone.utc).isoformat()
    with get_db_connection() as conn:
        conn.execute("""
            INSERT OR REPLACE INTO twins (hive_code, twin_data, updated_at)
            VALUES (?, ?, ?)
        """, (hive_code, data_str, now_iso))
        conn.commit()

def load_persisted_state():
    """Loads stored sessions and twins into memory on startup."""
    with get_db_connection() as conn:
        # Load sessions
        cursor = conn.execute("SELECT * FROM sessions")
        for row in cursor.fetchall():
            active_sessions[row["hive_code"]] = {
                "hive_code": row["hive_code"],
                "desired_state": row["desired_state"],
                "runtime_state": row["runtime_state"],
                "is_active": bool(row["is_active"]),
                "behavior_type": row["behavior_type"],
                "last_successful_send": row["last_successful_send"],
                "consecutive_failures": row["consecutive_failures"],
                "last_error": row["last_error"],
                "total_readings_sent": row["total_readings_sent"],
                "created_at": row["created_at"],
                "updated_at": row["updated_at"]
            }

        # Load twins
        t_cursor = conn.execute("SELECT * FROM twins")
        for row in t_cursor.fetchall():
            try:
                data = json.loads(row["twin_data"])
                twin = HiveDigitalTwin.from_dict(data)
                active_twins[row["hive_code"]] = twin
            except Exception as e:
                print(f"⚠️ [RESTORE WARNING] Failed to deserialize twin for {row['hive_code']}: {e}")

# ─── In-Memory Runtime State & Concurrency ──────────────────────────────────
active_twins: Dict[str, HiveDigitalTwin] = {}
active_sessions: Dict[str, Dict[str, Any]] = {}
hive_locks: Dict[str, asyncio.Lock] = {}

def get_hive_lock(hive_code: str) -> asyncio.Lock:
    if hive_code not in hive_locks:
        hive_locks[hive_code] = asyncio.Lock()
    return hive_locks[hive_code]

def get_session(hive_code: str) -> Dict[str, Any]:
    if hive_code not in active_sessions:
        now_iso = datetime.now(timezone.utc).isoformat()
        active_sessions[hive_code] = {
            "hive_code": hive_code,
            "desired_state": "STOPPED",     # "RUNNING" | "STOPPED"
            "runtime_state": "IDLE",        # "IDLE" | "RUNNING" | "DEGRADED" | "STOPPED"
            "is_active": False,
            "behavior_type": None,
            "last_successful_send": None,
            "consecutive_failures": 0,
            "last_error": None,
            "total_readings_sent": 0,
            "created_at": now_iso,
            "updated_at": now_iso
        }
        save_session_db(active_sessions[hive_code])
    return active_sessions[hive_code]

# ─── Smart Cloud-Sync State Hydration ───────────────────────────────────────
def fetch_last_reading_from_backend(hive_code: str) -> Optional[Dict[str, Any]]:
    """
    Queries Next.js API for the most recent reading of hive_code in PostgreSQL.
    Allows twin to resume from its exact last weight/temp even if database was reset.
    """
    try:
        parsed = urlparse(API_ENDPOINT)
        base_url = f"{parsed.scheme}://{parsed.netloc}"
        query_url = f"{base_url}/api/iot?hiveCode={hive_code}&limit=1"
        resp = requests.get(query_url, timeout=3.5)
        if resp.status_code == 200:
            data = resp.json()
            readings = data.get("readings", [])
            if readings and len(readings) > 0:
                return readings[0]
    except Exception:
        pass
    return None

def get_or_create_twin(hive_code: str, behavior_type: Optional[str] = None) -> HiveDigitalTwin:
    """Retrieves twin from memory, SQLite, or hydrates from backend history."""
    if hive_code not in active_twins:
        twin = HiveDigitalTwin(hive_code, behavior_type=behavior_type)
        last_reading = fetch_last_reading_from_backend(hive_code)
        if last_reading:
            twin.hydrate_from_last_reading(last_reading)
        active_twins[hive_code] = twin
        save_twin_db(hive_code, twin)
    return active_twins[hive_code]

# ─── Security: Header / Token Authorization ─────────────────────────────────
def verify_authorization(
    x_simulator_key: Optional[str] = Header(None),
    authorization: Optional[str] = Header(None)
):
    """Enforces constant-time API Key protection on control endpoints."""
    token = x_simulator_key
    if not token and authorization:
        parts = authorization.split()
        if len(parts) == 2 and parts[0].lower() == "bearer":
            token = parts[1]
    
    if not token or not hmac.compare_digest(token, SIMULATOR_API_KEY):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized: Valid x-simulator-key or Bearer token required to control simulation."
        )

# ─── Telemetry Ingestion Transmission & Safety Checks ───────────────────────
def validate_production_safety(endpoint: str):
    """Guards against accidental mutation of live SIH evaluation data."""
    try:
        parsed_host = urlparse(endpoint).hostname or ""
    except Exception:
        parsed_host = ""

    is_prod = parsed_host in [
        "honey-chain.vercel.app",
        "honey-chan.vercel.app",
        "turtling.vercel.app",
        "honey-chain-team-vanguard15.vercel.app"
    ]
    if is_prod and not ALLOW_PRODUCTION_INGESTION:
        raise HTTPException(
            status_code=403,
            detail=(
                f"Safety Guard: Direct transmission to production domain '{parsed_host}' is locked. "
                "Set ALLOW_PRODUCTION_INGESTION=true in environment to permit live evaluation ingestion."
            )
        )

def _sync_post(url: str, json_data: Dict[str, Any], headers: Dict[str, str]) -> requests.Response:
    # 16s timeout accommodates occasional Supabase PgBouncer pooler latency
    return requests.post(url, json=json_data, headers=headers, timeout=16.0)

async def transmit_payload(payload: Dict[str, Any]) -> bool:
    """
    Transmits telemetry packet to configured ingestion endpoint.
    Strictly updates transmission statistics WITHOUT mutating session control state!
    """
    hive_code = payload["hiveCode"]
    validate_production_safety(API_ENDPOINT)

    sess = get_session(hive_code)
    headers = {
        "Content-Type": "application/json",
        "x-device-key": IOT_DEVICE_KEY
    }
    now_iso = datetime.now(timezone.utc).isoformat()

    try:
        resp = await asyncio.to_thread(_sync_post, API_ENDPOINT, payload, headers)
        if resp.status_code in [200, 201]:
            sess["last_successful_send"] = now_iso
            sess["total_readings_sent"] += 1
            sess["consecutive_failures"] = 0
            sess["last_error"] = None
            sess["updated_at"] = now_iso
            hum = payload.get("humidity", "N/A")
            freq = payload.get("rawData", {}).get("inmp441", {}).get("dominantFreqHz", "N/A")
            batt = payload.get("battery", "N/A")
            print(f"📡 [SYNC SUCCESS] {hive_code} -> HTTP {resp.status_code} | Wt: {payload['weight']}kg | Temp: {payload['temperature']}°C | Hum: {hum}% | Mic: {freq}Hz | Batt: {batt}%")
            return True
        elif resp.status_code == 404:
            err = f"HTTP 404: Target hive '{hive_code}' not found in database."
            sess["consecutive_failures"] += 1
            sess["last_error"] = err
            sess["desired_state"] = "STOPPED"
            sess["is_active"] = False
            sess["runtime_state"] = "STOPPED"
            sess["updated_at"] = now_iso
            save_session_db(sess)
            print(f"⚠️ [UNREGISTERED HIVE] {hive_code} does not exist in backend database; auto-stopping simulation.")
            return False
        else:
            err = f"HTTP {resp.status_code}: {resp.text[:120]}"
            sess["consecutive_failures"] += 1
            sess["last_error"] = err
            sess["updated_at"] = now_iso
            save_session_db(sess)
            print(f"⚠️ [REJECTED] {hive_code} rejected by backend: {err}")
            return False
    except Exception as err:
        err_msg = str(err)
        sess["consecutive_failures"] += 1
        sess["last_error"] = err_msg
        sess["updated_at"] = now_iso
        save_session_db(sess)
        print(f"❌ [NETWORK ERROR] Failed to reach {API_ENDPOINT}: {err_msg}")
        return False

# ─── Background Simulation Loop (24/7 Operation) ────────────────────────────
async def background_loop():
    """
    Continuously advances state & transmits readings for all hives with desired_state == 'RUNNING'.
    Checks desired_state with per-hive locks to eliminate stop race conditions.
    Enforces 900-second (15-minute) fresh ML forward pass cadence and fail-closed readiness.
    """
    print(f"🚀 Background Simulator Loop Started (Target: {API_ENDPOINT}, Step: {SIMULATION_STEP_SECONDS}s, Interval: {CADENCE_SLEEP_SECONDS}s)")
    while True:
        try:
            # Guard: Fail-closed if ML models are not READY
            if MODELS_READY.get("status") != "READY":
                print(f"🛑 [MODELS BLOCKED] Publication halted. Status: {MODELS_READY.get('status')}, Errors: {MODELS_READY.get('errors')}")
                active_codes = [code for code, sess in list(active_sessions.items()) if sess.get("desired_state") == "RUNNING"]
                for hive_code in active_codes:
                    sess = active_sessions.get(hive_code)
                    if sess:
                        sess["runtime_state"] = "MODEL_NOT_READY"
                        sess["last_error"] = f"ML Models not ready: {MODELS_READY.get('errors')}"
                        save_session_db(sess)
                await asyncio.sleep(CADENCE_SLEEP_SECONDS)
                continue

            active_codes = [code for code, sess in list(active_sessions.items()) if sess.get("desired_state") == "RUNNING"]
            for hive_code in active_codes:
                try:
                    lock = get_hive_lock(hive_code)
                    async with lock:
                        sess = active_sessions.get(hive_code)
                        if not sess or sess["desired_state"] != "RUNNING":
                            continue

                        twin = active_twins.get(hive_code)
                        if not twin:
                            twin = get_or_create_twin(hive_code)

                        payload = twin.step(dt_seconds=SIMULATION_STEP_SECONDS)
                        save_twin_db(hive_code, twin)

                        if sess["desired_state"] != "RUNNING":
                            print(f"🛑 [ABORT SEND] {hive_code} stopped mid-tick; cancelling transmission.")
                            continue

                        success = await transmit_payload(payload)
                        if not success:
                            sess["runtime_state"] = "DEGRADED"
                        else:
                            sess["runtime_state"] = "RUNNING"
                        save_session_db(sess)
                except Exception as hive_err:
                    print(f"⚠️ [HIVE ERROR] Failure processing {hive_code}: {hive_err}")
        except Exception as e:
            print(f"⚠️ Error in background simulation tick: {e}")

        await asyncio.sleep(CADENCE_SLEEP_SECONDS)

# ─── Lifespan Context Manager ───────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite database and load state
    init_db()
    load_persisted_state()
    print(f"💾 Loaded SQLite persistence: {len(active_sessions)} sessions, {len(active_twins)} twins.")

    # Auto-initialize default hives on boot only if configured
    raw_env = os.getenv("AUTO_START_HIVES", "").strip()
    configured_codes = [c.strip() for c in raw_env.split(",") if c.strip()]
    if configured_codes:
        for code in configured_codes:
            twin = get_or_create_twin(code)
            sess = get_session(code)
            sess["desired_state"] = "RUNNING"
            sess["runtime_state"] = "RUNNING"
            sess["is_active"] = True
            sess["behavior_type"] = twin.behavior_type
            save_session_db(sess)
            print(f"🐝 Auto-provisioned digital twin for {code} ({twin.behavior_type})")

    bg_task = asyncio.create_task(background_loop())
    yield
    bg_task.cancel()
    try:
        await bg_task
    except asyncio.CancelledError:
        pass
    print("🛑 Background simulator task cleanly terminated.")

app = FastAPI(
    title="HoneyChain Persistent Intelligent Hive Digital Twin Simulator",
    version="2.4.0",
    description="24/7 Bio-Physical Beehive Simulation Service for HoneyChain IoT",
    lifespan=lifespan
)

# Tightened CORS: Explicit origins conforming to Starlette security guidelines
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://honey-chain.vercel.app",
    "https://honey-chan.vercel.app",
    "https://turtling.vercel.app",
    "https://honey-chain-team-vanguard15.vercel.app"
]
EXTRA_ORIGIN = os.getenv("FRONTEND_URL")
if EXTRA_ORIGIN and EXTRA_ORIGIN not in ALLOWED_ORIGINS:
    ALLOWED_ORIGINS.append(EXTRA_ORIGIN)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+|10\.\d+\.\d+\.\d+|.*\.vercel\.app)(:\d+)?",
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "x-simulator-key", "Authorization", "Accept"],
)

# ─── Request Models ─────────────────────────────────────────────────────────
class ControlRequest(BaseModel):
    hiveCode: str = Field(..., pattern=r"^[A-Za-z0-9_-]{1,50}$")
    behaviorType: Optional[str] = None

# ─── API Endpoints ──────────────────────────────────────────────────────────
@app.get("/health")
def health_check():
    """Keep-alive ping endpoint (<5ms) for free uptime monitor pinging."""
    active_count = sum(1 for s in active_sessions.values() if s.get("desired_state") == "RUNNING")
    total_sent = sum(s.get("total_readings_sent", 0) for s in active_sessions.values())
    is_ready = MODELS_READY.get("status") == "READY"

    return {
        "status": "healthy" if is_ready else MODELS_READY.get("status", "MODEL_NOT_READY"),
        "service": "HoneyChain Calibrated Digital Twin",
        "version": "4.0.0",
        "mode": "ML_GENERATIVE_ONLY",
        "models_ready": MODELS_READY,
        "active_hives_count": active_count,
        "total_readings_sent": total_sent
    }

@app.get("/readyz")
def readyz_check():
    """Readiness probe verifying operational state."""
    is_ready = MODELS_READY.get("status") == "READY"
    return {
        "ready": is_ready,
        "modelsLoaded": is_ready,
        "mode": "ML_GENERATIVE_ONLY",
        "models_ready": MODELS_READY
    }

@app.get("/api/simulator/status")
def get_status(
    hiveCode: str = "HC-HIVE-02",
    _: None = Depends(verify_authorization)
):
    """Returns honest, per-hive runtime state based on transmission health and freshness."""
    hive_code = hiveCode.strip()
    sess = get_session(hive_code)
    twin = active_twins.get(hive_code)

    if sess["desired_state"] != "RUNNING":
        return {
            "hiveCode": hive_code,
            "status": "STOPPED",
            "active": False,
            "desiredState": "STOPPED",
            "lastSuccessfulSend": sess["last_successful_send"],
            "consecutiveFailures": sess["consecutive_failures"],
            "totalReadingsSent": sess["total_readings_sent"],
            "endpoint": API_ENDPOINT
        }

    # Evaluate transmission freshness (>120s indicates pipeline degradation)
    is_failing = sess["consecutive_failures"] > 0
    is_stale = False
    if sess["last_successful_send"]:
        try:
            last_dt = datetime.fromisoformat(sess["last_successful_send"])
            age_sec = (datetime.now(timezone.utc) - last_dt).total_seconds()
            if age_sec > 120:
                is_stale = True
        except Exception:
            pass

    status_str = "DEGRADED" if (is_failing or is_stale) else "RUNNING"
    sess["runtime_state"] = status_str
    save_session_db(sess)

    return {
        "hiveCode": hive_code,
        "status": status_str,
        "active": True,
        "desiredState": "RUNNING",
        "runtimeState": status_str,
        "currentReadings": twin.to_dict() if twin else None,
        "lastSuccessfulSend": sess["last_successful_send"],
        "consecutiveFailures": sess["consecutive_failures"],
        "lastError": sess["last_error"],
        "totalReadingsSent": sess["total_readings_sent"],
        "endpoint": API_ENDPOINT
    }

@app.post("/api/simulator/start")
async def start_simulator(
    req: ControlRequest,
    response: Response,
    _: None = Depends(verify_authorization)
):
    """
    Synchronously transmits initial packet under per-hive lock.
    If transmission fails: Returns HTTP 502 with structured error and keeps state STOPPED.
    If transmission succeeds: Sets desired_state=RUNNING and returns HTTP 200.
    """
    hive_code = req.hiveCode.strip()
    lock = get_hive_lock(hive_code)
    
    async with lock:
        sess = get_session(hive_code)

        # Idempotent check
        if sess["desired_state"] == "RUNNING":
            return {
                "success": True,
                "status": sess["runtime_state"],
                "hiveCode": hive_code,
                "message": f"Simulator is already active for {hive_code}."
            }

        twin = get_or_create_twin(hive_code, behavior_type=req.behaviorType)
        
        # Advance state once for the initial payload
        initial_payload = twin.step(dt_seconds=INTERVAL_SECONDS)
        save_twin_db(hive_code, twin)
        
        # Test transmission synchronously
        transmission_success = await transmit_payload(initial_payload)

        if not transmission_success:
            err = sess["last_error"] or "Connection rejected by telemetry endpoint"
            sess["desired_state"] = "STOPPED"
            sess["runtime_state"] = "STOPPED"
            sess["is_active"] = False
            save_session_db(sess)
            response.status_code = status.HTTP_502_BAD_GATEWAY
            return {
                "success": False,
                "status": "FAILED",
                "hiveCode": hive_code,
                "error": f"Initial telemetry packet rejected by {API_ENDPOINT}: {err}",
                "message": "Simulator could not connect to backend telemetry ingestion. Verify API_ENDPOINT and IOT_DEVICE_KEY."
            }

        sess["desired_state"] = "RUNNING"
        sess["runtime_state"] = "RUNNING"
        sess["is_active"] = True
        sess["behavior_type"] = twin.behavior_type
        save_session_db(sess)

        return {
            "success": True,
            "status": "RUNNING",
            "hiveCode": hive_code,
            "behaviorType": twin.behavior_type,
            "firstPacketSent": True,
            "initialReading": {
                "temperature": initial_payload["temperature"],
                "humidity": initial_payload["humidity"],
                "weight": initial_payload["weight"],
                "beeActivity": initial_payload["beeActivity"]
            },
            "message": "Node is now ONLINE and streaming telemetry."
        }

@app.post("/api/simulator/stop")
async def stop_simulator(
    req: ControlRequest,
    _: None = Depends(verify_authorization)
):
    """
    Immediately sets desired_state='STOPPED' under per-hive lock.
    Guarantees no further transmission will be initiated for this hive.
    """
    hive_code = req.hiveCode.strip()
    lock = get_hive_lock(hive_code)
    
    async with lock:
        sess = get_session(hive_code)
        sess["desired_state"] = "STOPPED"
        sess["runtime_state"] = "STOPPED"
        sess["is_active"] = False
        save_session_db(sess)
        
        return {
            "success": True,
            "status": "STOPPED",
            "hiveCode": hive_code,
            "message": f"Simulation stopped for {hive_code}."
        }
