"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface ScanLocationMapProps {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  batchId?: string;
  bottleSerial?: string;
  scanCount?: number;
  timestamp?: string;
  locationName?: string;
}

// Controller to auto-center map when coordinates change
function MapCenterController({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

export default function ScanLocationMap({
  latitude,
  longitude,
  accuracy,
  batchId,
  bottleSerial,
  scanCount = 1,
  timestamp,
  locationName,
}: ScanLocationMapProps) {
  const [zoomLevel, setZoomLevel] = useState(18); // Default deep zoom (street/building level)

  const pinIcon = useMemo(() => {
    return L.divIcon({
      className: "honey-scan-pin-icon",
      html: `
        <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
          <div style="position: absolute; width: 40px; height: 40px; border-radius: 9999px; background: #f59e0b; opacity: 0.35; animation: pulse 2s infinite;"></div>
          <div style="width: 28px; height: 28px; border-radius: 9999px; background: #d97706; border: 3px solid #ffffff; box-shadow: 0 4px 14px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; font-size: 14px;">
            🍯
          </div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });
  }, []);

  const position: [number, number] = [latitude, longitude];

  return (
    <div className="w-full rounded-2xl overflow-hidden border border-amber-200 shadow-sm bg-amber-50/50">
      {/* Map Header Telemetry Bar */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-950 text-white px-4 py-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-bold tracking-wide">
            📍 Real-World GPS Telemetry
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(19, z + 1))}
            className="px-2 py-0.5 bg-white/10 hover:bg-white/20 rounded font-mono text-[11px] font-bold transition-colors"
            title="Zoom In (Building Level)"
          >
            Zoom +
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(12, z - 1))}
            className="px-2 py-0.5 bg-white/10 hover:bg-white/20 rounded font-mono text-[11px] font-bold transition-colors"
            title="Zoom Out"
          >
            Zoom -
          </button>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="h-64 w-full relative">
        <MapContainer
          center={position}
          zoom={zoomLevel}
          maxZoom={19}
          minZoom={6}
          scrollWheelZoom={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          <MapCenterController center={position} zoom={zoomLevel} />

          {/* GPS Accuracy Circle */}
          {accuracy && accuracy > 0 && accuracy < 2000 && (
            <Circle
              center={position}
              radius={Math.max(8, accuracy)}
              pathOptions={{
                color: "#f59e0b",
                fillColor: "#fbbf24",
                fillOpacity: 0.18,
                weight: 1.5,
                dashArray: "4, 4",
              }}
            />
          )}

          {/* Pin Marker */}
          <Marker position={position} icon={pinIcon}>
            <Popup className="rounded-xl font-sans text-xs">
              <div className="p-1 space-y-1">
                <div className="flex items-center gap-1 font-bold text-amber-900 border-b border-amber-100 pb-1">
                  <span>🍯</span>
                  <span>Verified Honey Bottle Scan</span>
                </div>
                <div className="font-mono text-[11px] text-gray-700">
                  <strong>Lat:</strong> {latitude.toFixed(6)}° N
                  <br />
                  <strong>Lng:</strong> {longitude.toFixed(6)}° E
                </div>
                {accuracy ? (
                  <p className="text-[10px] text-emerald-700 font-semibold">
                    🎯 Accuracy: ±{Math.round(accuracy)} meters (GPS Lock)
                  </p>
                ) : null}
                {bottleSerial ? (
                  <p className="text-[10px] text-gray-500">
                    Bottle: <strong className="font-mono text-gray-800">{bottleSerial}</strong>
                  </p>
                ) : null}
                <p className="text-[10px] text-gray-500">
                  Scan Count: <strong>#{scanCount}</strong>
                </p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>

        {/* Street-Level Precision Overlay Badge */}
        <div className="absolute bottom-2 left-2 z-[400] bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-amber-300 shadow-xs text-[10px] font-bold text-gray-800 flex items-center gap-1.5 pointer-events-none">
          <span className="text-emerald-600">●</span>
          <span>Building-Level Resolution (Zoom {zoomLevel}x)</span>
        </div>
      </div>

      {/* Coordinate & Accuracy Footer Details */}
      <div className="px-4 py-3 bg-white border-t border-amber-100 text-xs flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] text-gray-400 font-bold uppercase block">
            Exact GPS Coordinates
          </span>
          <p className="font-mono text-xs font-bold text-gray-900 mt-0.5">
            {latitude.toFixed(6)}° N, {longitude.toFixed(6)}° E
          </p>
        </div>

        {accuracy ? (
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase block">
              Precision Radius
            </span>
            <p className="font-semibold text-emerald-800 mt-0.5">
              ±{Math.round(accuracy)}m (High Accuracy)
            </p>
          </div>
        ) : null}

        <div>
          <span className="text-[10px] text-gray-400 font-bold uppercase block">
            Scan Recorded
          </span>
          <p className="font-semibold text-gray-800 mt-0.5">
            {timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Live Now"}
          </p>
        </div>
      </div>
    </div>
  );
}
