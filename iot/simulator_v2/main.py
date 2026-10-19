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
from typing import Dict, Any, Optional, List, Tuple, Set
from fastapi import FastAPI, Header, HTTPException, Depends, status, Response, Query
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
INTERVAL_SECONDS = int(os.getenv("INTERVAL_SECONDS", "30" if "localhost" in API_ENDPOINT else "900"))
SIMULATION_STEP_SECONDS = int(os.getenv("SIMULATION_STEP_SECONDS", str(INTERVAL_SECONDS)))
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
    """Initializes tables for sessions, digital twin states, and offline edge buffers."""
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
                updated_at TEXT NOT NULL,
                hive_biological_active INTEGER NOT NULL DEFAULT 1,
                iot_device_enabled INTEGER NOT NULL DEFAULT 1,
                network_connected INTEGER NOT NULL DEFAULT 1,
                buffer_count INTEGER NOT NULL DEFAULT 0
            )
        """)
        # Backward-compatible migrations for existing SQLite databases
        for col, col_type in [
            ("hive_biological_active", "INTEGER NOT NULL DEFAULT 1"),
            ("iot_device_enabled", "INTEGER NOT NULL DEFAULT 1"),
            ("network_connected", "INTEGER NOT NULL DEFAULT 1"),
            ("buffer_count", "INTEGER NOT NULL DEFAULT 0"),
        ]:
            try:
                conn.execute(f"ALTER TABLE sessions ADD COLUMN {col} {col_type}")
            except Exception:
                pass

        conn.execute("""
            CREATE TABLE IF NOT EXISTS twins (
                hive_code TEXT PRIMARY KEY,
                twin_data TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        # Local Edge Storage FIFO buffer for simulating offline rural apiary connectivity
        conn.execute("""
            CREATE TABLE IF NOT EXISTS offline_buffer (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                hive_code TEXT NOT NULL,
                payload_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()

def push_offline_buffer(hive_code: str, payload: Dict[str, Any]):
    """Caches telemetry reading locally in edge storage when network is offline."""
    now_iso = datetime.now(timezone.utc).isoformat()
    # Compute 1-based sequential buffer index for this offline outage period
    curr_count = get_offline_buffer_count(hive_code)
    seq_buf_idx = curr_count + 1

    payload["bufferIndex"] = seq_buf_idx
    payload["networkStatus"] = "OFFLINE_BUFFER"
    payload["wasBuffered"] = True
    if "rawData" not in payload or not isinstance(payload.get("rawData"), dict):
        payload["rawData"] = {}
    payload["rawData"]["bufferIndex"] = seq_buf_idx
    payload["rawData"]["networkStatus"] = "OFFLINE_BUFFER"
    payload["rawData"]["wasBuffered"] = True

    with get_db_connection() as conn:
        conn.execute("""
            INSERT INTO offline_buffer (hive_code, payload_json, created_at)
            VALUES (?, ?, ?)
        """, (hive_code, json.dumps(payload), now_iso))
        # Cap buffer at 500 readings per hive (FIFO ring buffer)
        conn.execute("""
            DELETE FROM offline_buffer WHERE hive_code = ? AND id NOT IN (
                SELECT id FROM offline_buffer WHERE hive_code = ? ORDER BY id DESC LIMIT 500
            )
        """, (hive_code, hive_code))
        conn.commit()

def get_offline_buffer_count(hive_code: str) -> int:
    """Returns the number of buffered packets awaiting network sync."""
    with get_db_connection() as conn:
        cur = conn.execute("SELECT COUNT(*) as cnt FROM offline_buffer WHERE hive_code = ?", (hive_code,))
        row = cur.fetchone()
        return int(row["cnt"]) if row else 0

buffer_flush_locks: Dict[str, asyncio.Lock] = {}

def get_flush_lock(hive_code: str) -> asyncio.Lock:
    if hive_code not in buffer_flush_locks:
        buffer_flush_locks[hive_code] = asyncio.Lock()
    return buffer_flush_locks[hive_code]

async def flush_offline_buffer(hive_code: str) -> Tuple[int, int]:
    """Flushes all queued edge buffer readings to cloud in FIFO order when WiFi/LoRa reconnects."""
    flush_lock = get_flush_lock(hive_code)
    if flush_lock.locked():
        # Already flushing in another concurrent task
        return 0, 0

    async with flush_lock:
        with get_db_connection() as conn:
            cur = conn.execute("SELECT id, payload_json FROM offline_buffer WHERE hive_code = ? ORDER BY id ASC", (hive_code,))
            rows = cur.fetchall()

        if not rows:
            return 0, 0

        success_count = 0
        failed_count = 0
        print(f"🔄 [SYNCING BUFFER] Flushing {len(rows)} cached edge packets for {hive_code}...")

        for idx, row in enumerate(rows, 1):
            try:
                payload = json.loads(row["payload_json"])
                # Ensure bufferIndex is sequentially accurate (1 to N)
                payload["bufferIndex"] = payload.get("bufferIndex", idx)
                payload["networkStatus"] = "OFFLINE_BUFFER"
                payload["wasBuffered"] = True
                if "rawData" in payload and isinstance(payload.get("rawData"), dict):
                    payload["rawData"]["bufferIndex"] = payload["bufferIndex"]
                    payload["rawData"]["networkStatus"] = "OFFLINE_BUFFER"
                    payload["rawData"]["wasBuffered"] = True
                ok = await transmit_payload(payload)
                if ok:
                    success_count += 1
                    with get_db_connection() as conn:
                        conn.execute("DELETE FROM offline_buffer WHERE id = ?", (row["id"],))
                        conn.commit()
                    # Dynamically update session buffer count in real-time as each packet flushes
                    sess = get_session(hive_code)
                    sess["buffer_count"] = get_offline_buffer_count(hive_code)
                    save_session_db(sess)
                else:
                    failed_count += 1
                    break
            except Exception as e:
                print(f"⚠️ Error flushing buffered packet {row['id']}: {e}")
                failed_count += 1
                break

        sess = get_session(hive_code)
        sess["buffer_count"] = get_offline_buffer_count(hive_code)
        save_session_db(sess)
        return success_count, failed_count


def save_session_db(sess: Dict[str, Any]):
    with get_db_connection() as conn:
        conn.execute("""
            INSERT OR REPLACE INTO sessions (
                hive_code, desired_state, runtime_state, is_active,
                behavior_type, last_successful_send, consecutive_failures,
                last_error, total_readings_sent, created_at, updated_at,
                hive_biological_active, iot_device_enabled, network_connected, buffer_count
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            sess["hive_code"], sess["desired_state"], sess["runtime_state"],
            1 if sess.get("is_active") else 0, sess.get("behavior_type"),
            sess.get("last_successful_send"), sess.get("consecutive_failures", 0),
            sess.get("last_error"), sess.get("total_readings_sent", 0),
            sess.get("created_at"), sess.get("updated_at"),
            1 if sess.get("hive_biological_active", True) else 0,
            1 if sess.get("iot_device_enabled", True) else 0,
            1 if sess.get("network_connected", True) else 0,
            sess.get("buffer_count", 0)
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
            row_keys = row.keys()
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
                "updated_at": row["updated_at"],
                "hive_biological_active": bool(row["hive_biological_active"]) if "hive_biological_active" in row_keys else True,
                "iot_device_enabled": bool(row["iot_device_enabled"]) if "iot_device_enabled" in row_keys else True,
                "network_connected": bool(row["network_connected"]) if "network_connected" in row_keys else True,
                "buffer_count": get_offline_buffer_count(row["hive_code"])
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
            "desired_state": "RUNNING",     # Default to 24/7 autonomous living hive
            "runtime_state": "RUNNING",
            "is_active": True,
            "behavior_type": None,
            "last_successful_send": None,
            "consecutive_failures": 0,
            "last_error": None,
            "total_readings_sent": 0,
            "created_at": now_iso,
            "updated_at": now_iso,
            "hive_biological_active": True,
            "iot_device_enabled": True,
            "network_connected": True,
            "buffer_count": get_offline_buffer_count(hive_code)
        }
        save_session_db(active_sessions[hive_code])
    return active_sessions[hive_code]

def fetch_last_reading_from_backend(hive_code: str) -> Optional[Dict[str, Any]]:
    """
    Queries Next.js API for the most recent reading of hive_code in PostgreSQL.
    Allows twin to resume from its exact last weight/temp even if container was restarted.
    Uses resilient retry loop (3 attempts, 10s timeout) to survive serverless cold starts.
    """
    for attempt in range(3):
        try:
            parsed = urlparse(API_ENDPOINT)
            base_url = f"{parsed.scheme}://{parsed.netloc}"
            query_url = f"{base_url}/api/iot?hiveCode={hive_code}&limit=1&fresh=true"
            resp = requests.get(query_url, timeout=10.0)
            if resp.status_code == 200:
                data = resp.json()
                readings = data.get("readings", [])
                if readings and len(readings) > 0:
                    return readings[0]
        except Exception as e:
            if attempt < 2:
                time.sleep(1.2)
            else:
                print(f"⚠️ [HYDRATION WARNING] Could not reach backend to hydrate {hive_code} after 3 attempts: {e}")
    return None

def fetch_registered_hives_from_backend() -> List[str]:
    """
    Queries Next.js API for all registered, non-deleted hives in PostgreSQL.
    Allows simulator to dynamically discover the live fleet without hardcoded hive codes.
    """
    try:
        parsed = urlparse(API_ENDPOINT)
        base_url = f"{parsed.scheme}://{parsed.netloc}"
        query_url = f"{base_url}/api/iot?action=hives"
        headers = {"x-device-key": IOT_DEVICE_KEY}
        resp = requests.get(query_url, headers=headers, timeout=4.0)
        if resp.status_code == 200:
            data = resp.json()
            hives = data.get("hives", [])
            codes = [h["hiveCode"] for h in hives if isinstance(h, dict) and h.get("hiveCode")]
            if codes:
                return sorted(list(set(codes)))
    except Exception as e:
        print(f"⚠️ [FLEET DISCOVERY] Could not reach backend hive registry: {e}")
    return []

def discover_registered_hives() -> List[str]:
    """
    Aggregates registered hives dynamically from:
    1. Remote PostgreSQL backend registry (/api/iot?action=hives)
    2. Local SQLite sessions and twins tables
    3. AUTO_START_HIVES environment variable (if specified)
    """
    discovered: Set[str] = set()

    # 1. Cloud-synced backend registry
    backend_codes = fetch_registered_hives_from_backend()
    if backend_codes:
        discovered.update(backend_codes)

    # 2. Local SQLite persistence
    try:
        with get_db_connection() as conn:
            cur = conn.execute("SELECT hive_code FROM sessions")
            for row in cur.fetchall():
                if row["hive_code"]:
                    discovered.add(row["hive_code"])
            cur = conn.execute("SELECT hive_code FROM twins")
            for row in cur.fetchall():
                if row["hive_code"]:
                    discovered.add(row["hive_code"])
    except Exception:
        pass

    # 3. Environment configuration if provided
    raw_env = os.getenv("AUTO_START_HIVES", "").strip()
    if raw_env:
        for c in raw_env.split(","):
            if c.strip():
                discovered.add(c.strip())

    return sorted(list(discovered))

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

            # Process all active/known hives
            target_codes = list(active_sessions.keys())
            if not target_codes:
                discovered = discover_registered_hives()
                for c in discovered:
                    get_session(c)
                target_codes = list(active_sessions.keys())

            for hive_code in target_codes:
                try:
                    lock = get_hive_lock(hive_code)
                    async with lock:
                        sess = get_session(hive_code)
                        if not sess:
                            continue

                        bio_active = sess.get("hive_biological_active", True)
                        iot_enabled = sess.get("iot_device_enabled", True)
                        net_connected = sess.get("network_connected", True)
                        desired_state = sess.get("desired_state", "RUNNING")

                        # If completely stopped by legacy stop command and not biological
                        if desired_state == "STOPPED" and not bio_active and not iot_enabled:
                            continue

                        twin = active_twins.get(hive_code)
                        if not twin:
                            twin = get_or_create_twin(hive_code)

                        # 1. Biological Layer: 24/7 living colony dynamics
                        if not bio_active:
                            # Biological state is paused by developer.
                            # Per Acceptance Test 13: Paused/stale twin cannot emit repeated stale values as fresh virtual readings.
                            sess["runtime_state"] = "BIOLOGY_PAUSED"
                            save_session_db(sess)
                            continue

                        payload = twin.step(dt_seconds=SIMULATION_STEP_SECONDS)
                        save_twin_db(hive_code, twin)

                        # 2. Virtual IoT Hardware Layer: Sensor Acquisition
                        if not iot_enabled:
                            sess["runtime_state"] = "HARDWARE_OFFLINE"
                            save_session_db(sess)
                            continue

                        # 3. Network & Buffer Layer: Edge Storage / Cloud Sync
                        if not net_connected:
                            # Network offline: Push packet into local SQLite FIFO buffer
                            push_offline_buffer(hive_code, payload)
                            sess["buffer_count"] = get_offline_buffer_count(hive_code)
                            sess["runtime_state"] = "BUFFERING_OFFLINE"
                            sess["updated_at"] = datetime.now(timezone.utc).isoformat()
                            save_session_db(sess)
                            print(f"📦 [LOCAL BUFFER] {hive_code} WiFi offline -> Stored reading in edge buffer. Backlog: {sess['buffer_count']}")
                        else:
                            # Network online: Flush any pending backlog in order, then transmit live reading
                            buf_cnt = get_offline_buffer_count(hive_code)
                            if buf_cnt > 0:
                                flushed, failed = await flush_offline_buffer(hive_code)
                                print(f"🔄 [BUFFER SYNC] {hive_code} reconnected -> Synced {flushed} backlog packets to cloud.")

                            # Live packet transmission: Buffer index is 0 and status is ONLINE
                            payload["bufferIndex"] = 0
                            payload["networkStatus"] = "ONLINE"
                            payload["wasBuffered"] = False
                            if "rawData" in payload and isinstance(payload.get("rawData"), dict):
                                payload["rawData"]["bufferIndex"] = 0
                                payload["rawData"]["networkStatus"] = "ONLINE"
                                payload["rawData"]["wasBuffered"] = False

                            success = await transmit_payload(payload)
                            sess["buffer_count"] = get_offline_buffer_count(hive_code)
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

    # Dynamically auto-provision digital twins for ALL discovered hives on boot
    discovered_codes = discover_registered_hives()
    print(f"🐝 Discovered {len(discovered_codes)} hives in fleet: {discovered_codes}")
    for code in discovered_codes:
        twin = get_or_create_twin(code)
        sess = get_session(code)
        # Ensure discovered hives boot in active 24/7 running mode unless explicitly stopped
        if sess.get("desired_state") != "STOPPED":
            sess["desired_state"] = "RUNNING"
            sess["runtime_state"] = "RUNNING"
            sess["is_active"] = True
            sess["hive_biological_active"] = True
            sess["iot_device_enabled"] = True
            sess["network_connected"] = True
            sess["behavior_type"] = twin.behavior_type
            save_session_db(sess)
        print(f"🐝 Provisioned digital twin for {code} ({twin.behavior_type}, status: {sess.get('runtime_state')})")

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

class ToggleRequest(BaseModel):
    hiveCode: str = Field(..., pattern=r"^[A-Za-z0-9_*-]{1,50}$")
    active: Optional[bool] = None
    enabled: Optional[bool] = None
    connected: Optional[bool] = None
    hiveCodes: Optional[List[str]] = None

class HarvestNotifyRequest(BaseModel):
    hiveCode: str = Field(..., pattern=r"^[A-Za-z0-9_-]{1,50}$")
    harvestedKg: float = Field(..., gt=0, le=50)
    postHarvestGrossKg: Optional[float] = None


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

@app.get("/api/simulator/fleet/status")
def get_fleet_status(_: None = Depends(verify_authorization)):
    """Returns runtime state for all registered or known simulator hives."""
    discovered = discover_registered_hives()
    for code in discovered:
        get_session(code)

    fleet = {}
    for code, sess in list(active_sessions.items()):
        twin = active_twins.get(code)
        fleet[code] = {
            "hiveCode": code,
            "status": sess.get("runtime_state", "STOPPED"),
            "desiredState": sess.get("desired_state", "STOPPED"),
            "hiveBiologicalActive": bool(sess.get("hive_biological_active", True)),
            "iotDeviceEnabled": bool(sess.get("iot_device_enabled", True)),
            "networkConnected": bool(sess.get("network_connected", True)),
            "bufferCount": get_offline_buffer_count(code),
            "lastSuccessfulSend": sess.get("last_successful_send"),
            "consecutiveFailures": sess.get("consecutive_failures", 0),
            "totalReadingsSent": sess.get("total_readings_sent", 0),
            "temperature": getattr(twin, "current_temp", None),
            "humidity": getattr(twin, "current_hum", None),
            "weight": getattr(twin, "current_weight", None),
        }
    return {"hives": fleet, "timestamp": datetime.now(timezone.utc).isoformat()}

@app.get("/api/simulator/status")
def get_status(
    hiveCode: Optional[str] = Query(None),
    _: None = Depends(verify_authorization)
):
    """Returns honest, per-hive runtime state based on transmission health and freshness."""
    if hiveCode:
        hive_code = hiveCode.strip()
    else:
        discovered = discover_registered_hives()
        hive_code = discovered[0] if discovered else (list(active_sessions.keys())[0] if active_sessions else "HC-HIVE-01")
    sess = get_session(hive_code)
    twin = active_twins.get(hive_code)

    if sess["desired_state"] != "RUNNING":
        return {
            "hiveCode": hive_code,
            "status": "STOPPED",
            "active": False,
            "desiredState": "STOPPED",
            "runtimeState": "STOPPED",
            "hiveBiologicalActive": bool(sess.get("hive_biological_active", False)),
            "iotDeviceEnabled": bool(sess.get("iot_device_enabled", False)),
            "networkConnected": bool(sess.get("network_connected", True)),
            "bufferCount": get_offline_buffer_count(hive_code),
            "lastSuccessfulSend": sess["last_successful_send"],
            "consecutiveFailures": sess["consecutive_failures"],
            "totalReadingsSent": sess["total_readings_sent"],
            "endpoint": API_ENDPOINT
        }

    # Evaluate transmission freshness (missing 2 consecutive cycles indicates pipeline degradation)
    is_failing = sess["consecutive_failures"] > 0
    is_stale = False
    stale_threshold = max(CADENCE_SLEEP_SECONDS * 2 + 30, 90)
    if sess["last_successful_send"]:
        try:
            last_dt = datetime.fromisoformat(sess["last_successful_send"])
            age_sec = (datetime.now(timezone.utc) - last_dt).total_seconds()
            if age_sec > stale_threshold:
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
        "hiveBiologicalActive": bool(sess.get("hive_biological_active", True)),
        "iotDeviceEnabled": bool(sess.get("iot_device_enabled", True)),
        "networkConnected": bool(sess.get("network_connected", True)),
        "bufferCount": get_offline_buffer_count(hive_code),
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
            sess["hive_biological_active"] = False
            sess["iot_device_enabled"] = False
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
        sess["hive_biological_active"] = True
        sess["iot_device_enabled"] = True
        sess["network_connected"] = True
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
        sess["hive_biological_active"] = False
        sess["iot_device_enabled"] = False
        save_session_db(sess)
        
        return {
            "success": True,
            "status": "STOPPED",
            "hiveCode": hive_code,
            "message": f"Simulation stopped for {hive_code}."
        }

@app.post("/api/simulator/hive/toggle")
async def toggle_hive_biology(
    req: ToggleRequest,
    _: None = Depends(verify_authorization)
):
    """Toggles 24/7 biological simulation for a single hive or 'ALL'."""
    target_code = req.hiveCode.strip()
    active = req.active if req.active is not None else True
    
    if req.hiveCodes and len(req.hiveCodes) > 0:
        codes = req.hiveCodes
    elif target_code.upper() in ["ALL", "*"]:
        discovered = discover_registered_hives()
        codes = list(set(list(active_sessions.keys()) + discovered))
    else:
        codes = [target_code]
    results = {}
    for code in codes:
        lock = get_hive_lock(code)
        async with lock:
            sess = get_session(code)
            sess["hive_biological_active"] = active
            if active:
                sess["desired_state"] = "RUNNING"
                sess["is_active"] = True
                sess["runtime_state"] = "RUNNING"
            save_session_db(sess)
            results[code] = active

    return {
        "success": True,
        "action": "hive_biology_toggle",
        "active": active,
        "affectedHives": results,
        "message": f"Biological simulation {'activated' if active else 'paused'} for {target_code}."
    }

@app.post("/api/simulator/iot/toggle")
async def toggle_iot_device(
    req: ToggleRequest,
    _: None = Depends(verify_authorization)
):
    """Enables or disables virtual HoneyChain IoT hardware sensor unit for a single hive or 'ALL'."""
    target_code = req.hiveCode.strip()
    enabled = req.enabled if req.enabled is not None else True

    if req.hiveCodes and len(req.hiveCodes) > 0:
        codes = req.hiveCodes
    elif target_code.upper() in ["ALL", "*"]:
        discovered = discover_registered_hives()
        codes = list(set(list(active_sessions.keys()) + discovered))
    else:
        codes = [target_code]
    results = {}
    for code in codes:
        lock = get_hive_lock(code)
        async with lock:
            sess = get_session(code)
            sess["iot_device_enabled"] = enabled
            if enabled:
                sess["desired_state"] = "RUNNING"
                sess["is_active"] = True
                sess["runtime_state"] = "RUNNING"
                sess["hive_biological_active"] = True
                sess["network_connected"] = True
            else:
                sess["runtime_state"] = "HARDWARE_OFFLINE"
            save_session_db(sess)
            results[code] = enabled

    return {
        "success": True,
        "action": "iot_hardware_toggle",
        "enabled": enabled,
        "affectedHives": results,
        "message": f"Virtual IoT sensor node {'enabled' if enabled else 'disabled'} for {target_code}."
    }

@app.post("/api/simulator/network/toggle")
async def toggle_network_connectivity(
    req: ToggleRequest,
    _: None = Depends(verify_authorization)
):
    """Connects or disconnects WiFi/LoRa uplink for a hive or 'ALL'."""
    target_code = req.hiveCode.strip()
    connected = req.connected if req.connected is not None else True

    if req.hiveCodes and len(req.hiveCodes) > 0:
        codes = req.hiveCodes
    elif target_code.upper() in ["ALL", "*"]:
        discovered = discover_registered_hives()
        codes = list(set(list(active_sessions.keys()) + discovered))
    else:
        codes = [target_code]
    results = {}
    flushed_total = 0
    for code in codes:
        lock = get_hive_lock(code)
        async with lock:
            sess = get_session(code)
            sess["network_connected"] = connected
            if connected and sess.get("iot_device_enabled", True) and sess.get("hive_biological_active", True):
                sess["desired_state"] = "RUNNING"
                sess["runtime_state"] = "RUNNING"
                sess["is_active"] = True
            elif not connected:
                sess["runtime_state"] = "BUFFERING_OFFLINE"

            sess["buffer_count"] = get_offline_buffer_count(code)
            save_session_db(sess)
            results[code] = {
                "connected": connected,
                "bufferCount": sess["buffer_count"],
                "status": sess.get("runtime_state", "RUNNING" if connected else "BUFFERING_OFFLINE"),
                "active": bool(sess.get("is_active", connected))
            }

        # If reconnected and edge buffer has pending packets, launch background task
        # so HTTP endpoint returns immediately (<50ms) without triggering Next.js 4-9s timeouts
        if connected and get_offline_buffer_count(code) > 0:
            asyncio.create_task(flush_offline_buffer(code))

    return {
        "success": True,
        "action": "network_toggle",
        "connected": connected,
        "affectedHives": results,
        "message": f"WiFi/LoRa {'connected' if connected else 'disconnected'} for {target_code}."
    }

@app.post("/api/simulator/network/sync")
async def sync_buffer_now(
    req: ToggleRequest,
    _: None = Depends(verify_authorization)
):
    """Manually forces background synchronization of all cached offline buffer readings."""
    target_code = req.hiveCode.strip()
    remaining = get_offline_buffer_count(target_code)
    if remaining > 0:
        asyncio.create_task(flush_offline_buffer(target_code))

    return {
        "success": True,
        "hiveCode": target_code,
        "queued": remaining,
        "message": f"Background synchronization triggered for {remaining} buffered telemetry packets."
    }

@app.post("/api/simulator/hive/harvest")
async def notify_harvest(
    req: HarvestNotifyRequest,
    _: None = Depends(verify_authorization)
):
    """Notifies digital twin of a verified honey harvest event to synchronize physical scale weight."""
    target_code = req.hiveCode.strip()
    lock = get_hive_lock(target_code)
    async with lock:
        twin = get_or_create_twin(target_code)
        new_weight = twin.apply_harvest(req.harvestedKg, req.postHarvestGrossKg)
        save_twin_db(target_code, twin)

        sess = get_session(target_code)
        sess["updated_at"] = datetime.now(timezone.utc).isoformat()
        save_session_db(sess)

    return {
        "success": True,
        "hiveCode": target_code,
        "harvestedKg": req.harvestedKg,
        "newGrossWeight": new_weight,
        "message": f"Successfully synchronized harvest of {req.harvestedKg} kg for {target_code}. New scale weight: {new_weight} kg."
    }

@app.post("/api/simulator/hive/reset")
async def reset_hive_state(
    req: ControlRequest,
    _: None = Depends(verify_authorization)
):
    """Cleans up in-memory twin, SQLite twin row, and offline buffer for a hive when readings are wiped."""
    target_code = req.hiveCode.strip()
    lock = get_hive_lock(target_code)
    async with lock:
        active_twins.pop(target_code, None)
        with get_db_connection() as conn:
            conn.execute("DELETE FROM twins WHERE hive_code = ?", (target_code,))
            conn.execute("DELETE FROM offline_buffer WHERE hive_code = ?", (target_code,))
            conn.commit()
        sess = get_session(target_code)
        sess["buffer_count"] = 0
        sess["total_readings_sent"] = 0
        sess["desired_state"] = "STOPPED"
        sess["runtime_state"] = "STOPPED"
        sess["is_active"] = False
        sess["iot_device_enabled"] = False
        save_session_db(sess)
    return {
        "success": True,
        "hiveCode": target_code,
        "message": f"Reset twin state, stopped device, and cleared buffer for {target_code}."
    }

if __name__ == "__main__":
    import uvicorn

    # Ensure repository root and package directory are in sys.path and PYTHONPATH
    # This guarantees Windows multiprocessing reloader child processes locate 'iot.simulator_v2.main'
    current_file = os.path.abspath(__file__)
    sim_dir = os.path.dirname(current_file)
    repo_root = os.path.dirname(os.path.dirname(sim_dir))

    for p in [repo_root, sim_dir]:
        if p not in sys.path:
            sys.path.insert(0, p)

    existing_pythonpath = os.environ.get("PYTHONPATH", "")
    os.environ["PYTHONPATH"] = f"{repo_root}{os.pathsep}{sim_dir}{os.pathsep}{existing_pythonpath}".rstrip(os.pathsep)

    port = int(os.getenv("PORT", "8080"))
    app_module = "iot.simulator_v2.main:app"
    print(f"🐝 HoneyChain Intelligent Simulator starting on http://localhost:{port}")
    uvicorn.run(app_module, host="0.0.0.0", port=port, reload=True)


