"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Layers, Compass } from "lucide-react";

const CLUSTERS = [
  {
    name: "Sonipat Honey Cluster",
    lat: 28.9931,
    lng: 77.0151,
    hives: 1200,
    health: 87,
    production: 4.8,
    status: "HEALTHY",
  },
  {
    name: "Moradabad Cluster",
    lat: 28.8386,
    lng: 78.7733,
    hives: 890,
    health: 82,
    production: 3.6,
    status: "WARNING",
  },
  {
    name: "Alwar Cluster",
    lat: 27.5530,
    lng: 76.6346,
    hives: 1450,
    health: 90,
    production: 5.2,
    status: "HEALTHY",
  },
  {
    name: "Pune Cluster",
    lat: 18.5204,
    lng: 73.8567,
    hives: 680,
    health: 65,
    production: 1.8,
    status: "CRITICAL",
  },
  {
    name: "Kangra Cluster",
    lat: 32.0998,
    lng: 76.2691,
    hives: 940,
    health: 88,
    production: 3.9,
    status: "HEALTHY",
  },
  {
    name: "Ranchi Cluster",
    lat: 23.3441,
    lng: 85.3096,
    hives: 520,
    health: 81,
    production: 2.1,
    status: "WARNING",
  },
];

const STYLES = {
  dark: "https://tiles.openfreemap.org/styles/dark",
  liberty: "https://tiles.openfreemap.org/styles/liberty",
  positron: "https://tiles.openfreemap.org/styles/positron",
};

export default function GISMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [styleMode, setStyleMode] = useState<"dark" | "liberty" | "positron">("dark");

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: STYLES[styleMode],
      center: [78.0, 24.5], // [lng, lat]
      zoom: 4.8,
      attributionControl: false,
    });

    mapRef.current = map;

    // Navigation Controls
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.on("load", () => {
      // Fit clusters
      const bounds = new maplibregl.LngLatBounds();
      CLUSTERS.forEach((c) => bounds.extend([c.lng, c.lat]));
      map.fitBounds(bounds, { padding: 40, maxZoom: 8 });
    });

    // Render Markers
    CLUSTERS.forEach((cluster) => {
      const isHealthy = cluster.status === "HEALTHY";
      const isWarning = cluster.status === "WARNING";
      const color = isHealthy ? "#22c55e" : isWarning ? "#f59e0b" : "#ef4444";
      const fillColor = isHealthy ? "#15803d" : isWarning ? "#b45309" : "#b91c1c";
      const radius = Math.max(14, Math.round(Math.sqrt(cluster.hives)));

      const el = document.createElement("div");
      el.className = "cursor-pointer group relative flex items-center justify-center";
      el.style.width = `${radius * 2}px`;
      el.style.height = `${radius * 2}px`;

      el.innerHTML = `
        <div style="position: absolute; inset: 0; border-radius: 9999px; background: ${color}; opacity: 0.25; animation: mapPulse 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="width: ${radius * 1.5}px; height: ${radius * 1.5}px; border-radius: 9999px; background: ${fillColor}; border: 2px solid ${color}; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 12px ${color}88;">
          <span style="font-size: 11px;">🐝</span>
        </div>
      `;

      const popup = new maplibregl.Popup({
        offset: radius + 4,
        closeButton: true,
        closeOnClick: false,
      }).setHTML(`
        <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 200px;">
          <h3 style="font-weight: 800; font-size: 13px; color: #111827; border-bottom: 1px solid #f3f4f6; padding-bottom: 4px; margin-bottom: 6px;">
            ${cluster.name}
          </h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px; margin-bottom: 6px;">
            <div>
              <span style="color: #6b7280; display: block; font-size: 10px;">Active Hives</span>
              <strong style="color: #111827;">${cluster.hives.toLocaleString()}</strong>
            </div>
            <div>
              <span style="color: #6b7280; display: block; font-size: 10px;">Avg Health</span>
              <strong style="color: ${color};">${cluster.health}%</strong>
            </div>
            <div>
              <span style="color: #6b7280; display: block; font-size: 10px;">Yield / Hive</span>
              <strong style="color: #92400e;">${cluster.production} kg</strong>
            </div>
            <div>
              <span style="color: #6b7280; display: block; font-size: 10px;">Status</span>
              <strong style="color: ${color}; text-transform: uppercase;">${cluster.status}</strong>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 9px; color: #9ca3af; border-top: 1px solid #f3f4f6; padding-top: 4px;">
            <span>GPS: ${cluster.lat.toFixed(2)}°N, ${cluster.lng.toFixed(2)}°E</span>
            <span style="color: #d97706; font-weight: 600;">OpenFreeMap</span>
          </div>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([cluster.lng, cluster.lat])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.push(marker);
    });

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const toggleStyle = (style: "dark" | "liberty" | "positron") => {
    setStyleMode(style);
    if (mapRef.current) {
      mapRef.current.setStyle(STYLES[style]);
    }
  };

  return (
    <div className="w-full h-full relative rounded-xl overflow-hidden border border-gray-800">
      {/* Style Toggle */}
      <div className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-black/70 backdrop-blur-md p-1 rounded-lg border border-white/10 text-xs">
        <Layers size={12} className="text-amber-400 ml-1 mr-0.5" />
        <button
          type="button"
          onClick={() => toggleStyle("dark")}
          className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
            styleMode === "dark"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Dark
        </button>
        <button
          type="button"
          onClick={() => toggleStyle("liberty")}
          className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
            styleMode === "liberty"
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Liberty
        </button>
      </div>

      <div ref={containerRef} className="w-full h-full" />

      {/* Attribution */}
      <div className="absolute bottom-1 right-1 z-10 px-1.5 py-0.5 bg-black/60 backdrop-blur-xs rounded text-[9px] text-gray-400 flex items-center gap-1">
        <Compass size={9} className="text-amber-400" />
        <span>OpenFreeMap</span>
        <span>•</span>
        <span>© OpenStreetMap</span>
      </div>
    </div>
  );
}
