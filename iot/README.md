# 🐝 HoneyChain 24/7 Virtual IoT Edge Gateway

This service runs 24/7 as an **IoT Device Twin / Virtual Fleet** simulating real ESP32 microcontrollers deployed across official KVIC smart apiaries.

It continuously streams bioacoustic analysis (trained on the MuSAE UrBAN dataset), load-cell weight dynamics, microclimate temperature/humidity, and battery voltage to the HoneyChain platform (`/api/iot/readings`).

---

## 🚀 Deploy 24/7 on Render.com (100% Free)

Since your AI microservice is already hosted on Render, you can deploy this in 2 minutes under the same Render account:

### Step 1: Create a New Web Service on Render
1. Log in to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** -> **Web Service**.
3. Connect your GitHub repository: `Honey-chan`.

### Step 2: Configure Service Settings
| Setting | Value |
| :--- | :--- |
| **Name** | `honeychain-iot-gateway` |
| **Region** | Singapore / Oregon / Frankfurt (any) |
| **Root Directory** | `iot` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` |

### Step 3: Set Environment Variables
Under the **Environment Variables** section, add:
* `NODE_ENV` = `production`
* `API_ENDPOINT` = `https://honey-chan.vercel.app/api/iot/readings`
* `IOT_DEVICE_KEY` = `dev-only-iot-device-key` *(or your production secret key)*
* `INTERVAL_MS` = `25000` *(sends telemetry every 25 seconds)*
* `PORT` = `8080` *(Render sets this automatically)*

### Step 4: Click "Create Web Service"
Render will build and launch your 24/7 virtual gateway!

---

## 🌐 Live Health & Fleet Inspection
Once deployed, open your Render service URL (e.g. `https://honeychain-iot-gateway.onrender.com/`):
It will return a live JSON status showing:
```json
{
  "status": "ONLINE",
  "service": "HoneyChain 24/7 Virtual ESP32 Gateway",
  "version": "2.4.0",
  "uptimeSeconds": 3412,
  "ticks": 136,
  "intervalMs": 25000,
  "targetEndpoint": "https://honey-chan.vercel.app/api/iot/readings",
  "activeHivesCount": 7,
  "timestamp": "2026-09-19T00:15:00.000Z"
}
```

> **Pro-Tip (Prevent Free Tier Sleep):**
> Add your Render URL to a free uptime monitor like [UptimeRobot](https://uptimerobot.com/) or [cron-job.org](https://cron-job.org/) to ping `https://honeychain-iot-gateway.onrender.com/` every 10 minutes. This keeps Render's free tier awake 24 hours a day, 365 days a year!
