#!/usr/bin/env python3
"""
🐝 HoneyChain Virtual ESP32 Device Layer (CLI & Headless Simulator)
--------------------------------------------------------------------
Implements Layer 2 (Virtual Device / Firmware Layer) of the HoneyChain IoT Architecture:

1. Hive Environment Simulator  ───> HiveDigitalTwin (Physics & SDE Langevin)
2. Virtual ESP32 Device Layer  ───> virtual_esp32.py (ADC emulation, timing, framing)
3. HTTP / Telemetry Layer      ───> Authenticated HTTP POST (x-device-key)
4. HoneyChain Backend + DB     ───> Ingestion route (/api/iot/readings) & PostgreSQL
5. ML Models / AI Advisor      ───> Dynamic hive analytics & harvest alerts

Usage:
  # Run 5 transmission cycles at 5s interval for HC-HIVE-02:
  python virtual_esp32.py --hive HC-HIVE-02 --interval 5 --cycles 5

  # Run continuous simulation:
  python virtual_esp32.py --hive HC-HIVE-02 --interval 30

  # Dry-run (inspect generated telemetry packets without sending to network):
  python virtual_esp32.py --hive HC-HIVE-02 --dry-run
"""

import os
import sys
import time
import json
import argparse
import requests
from datetime import datetime, timezone
from typing import Dict, Any, Optional

# Ensure project root in Python path
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
sys.path.insert(0, PROJECT_ROOT)

try:
    from simulator_v2.engine import HiveDigitalTwin
except ImportError:
    # Fallback to local import if run from different cwd
    from iot.simulator_v2.engine import HiveDigitalTwin


import urllib.parse

class VirtualESP32Node:
    """
    Virtual microcontroller node emulating ESP32 firmware execution:
    - Microcontroller Boot & Initialization
    - ADC Sampling from virtual sensors (DHT11, HX711, INMP441)
    - Hardware-matched resolution, quantization & limits
    - Monotonic Sequence numbering
    - Authenticated Telemetry Transmission with backoff
    - Security guard against accidental transmission using development keys to remote endpoints
    """

    def __init__(
        self,
        hive_code: str = "HC-HIVE-02",
        api_endpoint: str = "http://localhost:3000/api/iot/readings",
        device_key: str = "dev-only-iot-device-key",
        dry_run: bool = False
    ):
        self.hive_code = hive_code.strip()
        self.api_endpoint = api_endpoint.strip()
        self.device_key = device_key.strip()
        self.dry_run = dry_run

        # Security Guard: Reject development keys against remote production endpoints
        if not self.dry_run:
            parsed = urllib.parse.urlparse(self.api_endpoint)
            hostname = parsed.hostname or ""
            is_local = hostname in ("localhost", "127.0.0.1", "0.0.0.0", "::1")
            if not is_local and (self.device_key == "dev-only-iot-device-key" or "dev-only" in self.device_key.lower()):
                raise ValueError(
                    f"Security Error: Cannot transmit live telemetry to remote endpoint '{self.api_endpoint}' "
                    "using placeholder key 'dev-only-iot-device-key'. Please provide a valid provisioned secret via "
                    "--key or HONEYCHAIN_DEVICE_KEY environment variable, or use --dry-run."
                )

        self.sequence_number = 0
        self.total_sent = 0
        self.failed_sends = 0
        self.is_booted = False

        # Layer 1: Instantiate Hive Environment Digital Twin
        self.twin = HiveDigitalTwin(hive_code=self.hive_code, behavior_type="HARVEST_PLATEAU")

    def boot(self):
        """Simulates ESP32 boot sequence, peripheral init, and network check."""
        print("==================================================================")
        print(f"🐝 Booting Virtual ESP32 Sentinel Node [{self.hive_code}]")
        print("==================================================================")
        print(f"  • Architecture: ESP32-S3 Dual-Core 240MHz (Virtual)")
        print(f"  • Microclimate Sensor: DHT11 on GPIO 21 (Single-Bus)")
        print(f"  • Load Cell Scale: Bosche 40kg + HX711 24-bit ADC on GPIO 16/4")
        print(f"  • Bioacoustic Mic: INMP441 I2S on GPIO 14/15/32")
        print(f"  • Power Subsystem: TP4056 BMS + 18650 Li-ion (Estimated)")
        print(f"  • Ingestion Target: {self.api_endpoint}")
        print(f"  • Mode: {'DRY-RUN (Local Inspect)' if self.dry_run else 'LIVE CLOUD TELEMETRY'}")
        print("==================================================================")
        time.sleep(0.5)
        self.is_booted = True
        print("✅ [BOOT COMPLETE] Peripheral buses initialized. Ready for acquisition.\n")

    def acquire_and_transmit(self, dt_seconds: float = 30.0) -> Dict[str, Any]:
        """
        Executes one full hardware-firmware cycle:
        1. Advances hive physical state via Langevin SDE / GRU
        2. Applies sensor ADC quantization (DHT11 1°C, HX711 noise, 40kg clamp)
        3. Constructs schema-validated JSON payload
        4. Transmits HTTP POST to HoneyChain backend
        """
        if not self.is_booted:
            self.boot()

        self.sequence_number += 1

        # Advance digital twin physics
        payload = self.twin.step(dt_seconds=dt_seconds)

        # Enforce device layer provenance
        payload["rawData"]["source"] = "VIRTUAL_ESP32_NODE"
        payload["sequenceNumber"] = self.sequence_number

        print(f"[{datetime.now().strftime('%H:%M:%S')}] 📡 Cycle #{self.sequence_number} | "
              f"Temp: {payload['temperature']}°C | Hum: {payload['humidity']}% | "
              f"Wt: {payload['weight']}kg | Batt: {payload['battery']}%")

        if self.dry_run:
            print("   ℹ️ [DRY-RUN] Packet generated successfully (Transmission skipped).")
            self.total_sent += 1
            return payload

        # HTTP Telemetry Transmission
        headers = {
            "Content-Type": "application/json",
            "x-device-key": self.device_key
        }

        try:
            resp = requests.post(self.api_endpoint, json=payload, headers=headers, timeout=12.0)
            if resp.status_code in [200, 201]:
                self.total_sent += 1
                print(f"   ✅ HTTP {resp.status_code} OK (Cloud synchronized)")
            elif resp.status_code == 404:
                self.failed_sends += 1
                print(f"   ⚠️ HTTP 404: Hive '{self.hive_code}' not found in database.")
            else:
                self.failed_sends += 1
                print(f"   ❌ HTTP {resp.status_code}: {resp.text[:120]}")
        except Exception as err:
            self.failed_sends += 1
            print(f"   ❌ Network Error: {err}")

        return payload

    def run_loop(self, interval_seconds: float = 30.0, max_cycles: Optional[int] = None):
        """Runs continuous telemetry acquisition loop."""
        self.boot()
        cycle = 0
        try:
            while True:
                cycle += 1
                self.acquire_and_transmit(dt_seconds=interval_seconds)

                if max_cycles and cycle >= max_cycles:
                    print(f"\n🏁 Finished {max_cycles} requested simulation cycles.")
                    break

                time.sleep(interval_seconds)
        except KeyboardInterrupt:
            print("\n🛑 Virtual ESP32 execution interrupted by user.")
        finally:
            print(f"\n📊 Summary: Total Cycles: {cycle} | Successful: {self.total_sent} | Failed: {self.failed_sends}")


def main():
    parser = argparse.ArgumentParser(description="HoneyChain Virtual ESP32 Sentinel Node")
    parser.add_argument("--hive", default=os.getenv("HONEYCHAIN_HIVE_CODE", os.getenv("HIVE_CODE", "HC-HIVE-02")), help="Target Hive Code (e.g. HC-HIVE-02)")
    parser.add_argument("--endpoint", default=os.getenv("HONEYCHAIN_API_ENDPOINT", os.getenv("API_ENDPOINT", "http://localhost:3000/api/iot/readings")), help="Backend ingestion endpoint")
    parser.add_argument("--key", default=os.getenv("HONEYCHAIN_DEVICE_KEY", os.getenv("IOT_DEVICE_KEY", "dev-only-iot-device-key")), help="IoT Device Key for authentication")
    parser.add_argument("--interval", type=float, default=900.0, help="Sampling interval in seconds (default: 900 for 15-min cadence)")
    parser.add_argument("--cycles", type=int, default=None, help="Maximum number of cycles to run (default: infinite)")
    parser.add_argument("--dry-run", action="store_true", help="Inspect generated telemetry packets without sending to network")

    args = parser.parse_args()

    node = VirtualESP32Node(
        hive_code=args.hive,
        api_endpoint=args.endpoint,
        device_key=args.key,
        dry_run=args.dry_run
    )
    node.run_loop(interval_seconds=args.interval, max_cycles=args.cycles)


if __name__ == "__main__":
    main()
