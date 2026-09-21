"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Maximize2, Minimize2, RotateCcw, Compass } from "lucide-react";

export type Cluster = {
  id?: number | string;
  name?: string;
  district?: string;
  state?: string;
  totalBeekeepers?: number;
  totalHives?: number;
  batches?: number;
  avgHealth?: number;
  totalProductionTons?: string | number;
  latitude?: number | string;
  longitude?: number | string;
  lat?: number | string;
  lng?: number | string;
};

interface AdminMapProps {
  clusters: Cluster[];
  height?: string;
  className?: string;
  initialStyle?: "positron" | "bright" | "liberty" | "dark" | "fiord" | "3d";
}

// Exact styles from https://openfreemap.org
export const OPENFREEMAP_STYLES = [
  { id: "positron", name: "Positron", url: "https://tiles.openfreemap.org/styles/positron" },
  { id: "bright", name: "Bright", url: "https://tiles.openfreemap.org/styles/bright" },
  { id: "liberty", name: "Liberty", url: "https://tiles.openfreemap.org/styles/liberty" },
  { id: "dark", name: "Dark", url: "https://tiles.openfreemap.org/styles/dark" },
  { id: "fiord", name: "Fiord", url: "https://tiles.openfreemap.org/styles/fiord" },
  { id: "3d", name: "3D", url: "https://tiles.openfreemap.org/styles/liberty" },
] as const;

/**
 * Returns [longitude, latitude] in standard GeoJSON format
 */
export const getClusterCoordinates = (cluster: Cluster): [number, number] => {
  const directLat = cluster.latitude ?? cluster.lat;
  const directLng = cluster.longitude ?? cluster.lng;

  if (
    directLat !== undefined &&
    directLng !== undefined &&
    Number.isFinite(Number(directLat)) &&
    Number.isFinite(Number(directLng))
  ) {
    return [Number(directLng), Number(directLat)];
  }

  const district = (cluster.district || "").toLowerCase();
  const state = (cluster.state || "").toLowerCase();
  const name = (cluster.name || "").toLowerCase();

  if (district.includes("sonipat") || name.includes("sonipat")) {
    return [77.0151, 28.9931];
  }
  if (district.includes("kurukshetra") || name.includes("kurukshetra")) {
    return [76.8783, 29.9695];
  }
  if (
    district.includes("south 24 parganas") ||
    state.includes("west bengal") ||
    name.includes("sunderbans") ||
    name.includes("sundarbans")
  ) {
    return [88.4010, 22.1350];
  }
  if (
    district.includes("nainital") ||
    state.includes("uttarakhand") ||
    name.includes("ramnagar") ||
    name.includes("nainital")
  ) {
    return [79.4542, 29.3919];
  }
  if (
    district.includes("muzaffarpur") ||
    state.includes("bihar") ||
    name.includes("muzaffarpur")
  ) {
    return [85.3647, 26.1209];
  }
  if (
    district.includes("kangra") ||
    district.includes("shimla") ||
    state.includes("himachal") ||
    name.includes("kangra") ||
    name.includes("shimla")
  ) {
    return [76.2691, 32.0998];
  }
  if (
    district.includes("pulwama") ||
    state.includes("jammu") ||
    state.includes("kashmir") ||
    name.includes("pulwama") ||
    name.includes("kashmir")
  ) {
    return [74.8990, 33.8740];
  }
  if (
    district.includes("ludhiana") ||
    state.includes("punjab") ||
    name.includes("ludhiana")
  ) {
    return [75.8573, 30.9010];
  }
  if (
    district.includes("bharatpur") ||
    district.includes("alwar") ||
    state.includes("rajasthan") ||
    name.includes("bharatpur") ||
    name.includes("alwar")
  ) {
    return [77.5030, 27.2152];
  }
  if (district.includes("moradabad") || name.includes("moradabad")) {
    return [78.7733, 28.8386];
  }
  if (
    district.includes("pune") ||
    state.includes("maharashtra") ||
    name.includes("pune")
  ) {
    return [73.8567, 18.5204];
  }
  if (
    district.includes("ranchi") ||
    state.includes("jharkhand") ||
    name.includes("ranchi")
  ) {
    return [85.3096, 23.3441];
  }

  // India geographic center
  return [78.9629, 22.5937];
};

export default function AdminMap({
  clusters,
  height = "460px",
  className = "",
  initialStyle = "liberty",
}: AdminMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [activeStyle, setActiveStyle] = useState<string>(initialStyle);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedClusterId, setSelectedClusterId] = useState<string | number | "all">("all");

  // Center on India by default with full country view
  const fitAllClusters = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!clusters || clusters.length === 0) {
      map.flyTo({ center: [78.9629, 22.5937], zoom: 4.5, pitch: 0, bearing: 0, duration: 1000 });
      return;
    }

    const points = clusters.map(getClusterCoordinates);
    const bounds = new maplibregl.LngLatBounds();
    points.forEach((pt) => bounds.extend(pt));

    map.fitBounds(bounds, {
      padding: { top: 60, bottom: 60, left: 60, right: 60 },
      maxZoom: 7,
      duration: 1000,
    });
    setSelectedClusterId("all");
  }, [clusters]);

  // Initialize MapLibre GL with OpenFreeMap vector styles
  useEffect(() => {
    if (!containerRef.current) return;

    const styleObj = OPENFREEMAP_STYLES.find((s) => s.id === activeStyle) || OPENFREEMAP_STYLES[2];

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleObj.url,
      center: [78.9629, 22.5937], // India Center
      zoom: 4.6,
      minZoom: 3,
      maxZoom: 18,
      attributionControl: false,
    });

    mapRef.current = map;

    // Zoom Controls in Top Right (standard MapLibre)
    const navControl = new maplibregl.NavigationControl({
      showCompass: false,
    });
    map.addControl(navControl, "top-right");

    map.on("load", () => {
      fitAllClusters();
    });

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Handle Style Changes (Positron, Bright, Liberty, Dark, Fiord, 3D)
  const handleSelectStyle = (styleId: string) => {
    const map = mapRef.current;
    if (!map) return;

    setActiveStyle(styleId);

    const styleObj = OPENFREEMAP_STYLES.find((s) => s.id === styleId) || OPENFREEMAP_STYLES[2];
    map.setStyle(styleObj.url);

    if (styleId === "3d") {
      map.dragRotate.enable();
      map.easeTo({
        pitch: 60,
        bearing: 45,
        zoom: Math.max(map.getZoom(), 8.5),
        duration: 1200,
      });
    } else {
      map.easeTo({
        pitch: 0,
        bearing: 0,
        duration: 800,
      });
      map.dragRotate.disable();
    }
  };

  // Fly to specific cluster
  const handleFlyToCluster = (cluster: Cluster) => {
    const map = mapRef.current;
    if (!map) return;

    const coords = getClusterCoordinates(cluster);
    setSelectedClusterId(cluster.id ?? cluster.name ?? "selected");

    map.flyTo({
      center: coords,
      zoom: activeStyle === "3d" ? 12 : 9.5,
      pitch: activeStyle === "3d" ? 60 : 0,
      bearing: activeStyle === "3d" ? 45 : 0,
      duration: 1400,
      essential: true,
    });
  };

  // Render sleek, non-intrusive Map Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    clusters.forEach((cluster) => {
      const coords = getClusterCoordinates(cluster);
      const health = cluster.avgHealth ?? 85;
      const isHealthy = health >= 85;
      const isWarning = health >= 75 && health < 85;
      const pinColor = isHealthy ? "#059669" : isWarning ? "#d97706" : "#dc2626";

      // Sleek SVG pin that doesn't block the map labels or roads
      const pinEl = document.createElement("div");
      pinEl.className = "openfreemap-pin group cursor-pointer select-none";
      pinEl.style.width = "26px";
      pinEl.style.height = "34px";
      pinEl.style.position = "relative";
      pinEl.style.transform = "translate(-50%, -100%)";

      pinEl.innerHTML = `
        <div style="position: relative; width: 26px; height: 34px; transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);">
          <svg width="26" height="34" viewBox="0 0 26 34" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 5px rgba(0,0,0,0.35));">
            <path d="M13 0C5.82 0 0 5.82 0 13C0 22.75 13 34 13 34C13 34 26 22.75 26 13C26 5.82 20.18 0 13 0Z" fill="${pinColor}"/>
            <circle cx="13" cy="12" r="6" fill="#ffffff"/>
            <circle cx="13" cy="12" r="3.5" fill="${pinColor}"/>
          </svg>
        </div>
      `;

      // Telemetry Popup on click
      const popupHtml = `
        <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 210px;">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; border-bottom: 1px solid #f3f4f6; padding-bottom: 6px; margin-bottom: 8px;">
            <div>
              <h4 style="font-weight: 800; font-size: 13px; color: #111827; margin: 0; line-height: 1.2;">
                ${cluster.name}
              </h4>
              <p style="font-size: 11px; color: #6b7280; margin: 2px 0 0 0;">
                ${cluster.district ? `${cluster.district}, ` : ""}${cluster.state || "India"}
              </p>
            </div>
            <span style="font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 9999px; background: ${
              isHealthy ? "#ecfdf5" : isWarning ? "#fffbeb" : "#fef2f2"
            }; color: ${
              isHealthy ? "#065f46" : isWarning ? "#92400e" : "#991b1b"
            }; border: 1px solid ${
              isHealthy ? "#a7f3d0" : isWarning ? "#fde68a" : "#fecaca"
            };">
              ${health}% Health
            </span>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px; margin-bottom: 6px;">
            <div style="background: #f9fafb; padding: 5px 7px; border-radius: 6px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Active Hives</span>
              <strong style="color: #111827; font-size: 12px;">${cluster.totalHives ?? 0}</strong>
            </div>
            <div style="background: #f9fafb; padding: 5px 7px; border-radius: 6px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Beekeepers</span>
              <strong style="color: #111827; font-size: 12px;">${cluster.totalBeekeepers ?? 0}</strong>
            </div>
            <div style="background: #f9fafb; padding: 5px 7px; border-radius: 6px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Production</span>
              <strong style="color: #92400e; font-size: 12px;">${cluster.totalProductionTons ?? cluster.batches ?? 0} T</strong>
            </div>
            <div style="background: #f9fafb; padding: 5px 7px; border-radius: 6px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Audit Status</span>
              <strong style="color: #059669; font-size: 11px;">Verified</strong>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 9px; color: #9ca3af; border-top: 1px solid #f3f4f6; padding-top: 4px;">
            <span>GPS: ${coords[1].toFixed(2)}°N, ${coords[0].toFixed(2)}°E</span>
            <span style="color: #d97706; font-weight: 600;">OpenFreeMap Vector</span>
          </div>
        </div>
      `;

      const popup = new maplibregl.Popup({
        offset: [0, -32],
        closeButton: true,
        closeOnClick: false,
        className: "custom-maplibre-popup",
      }).setHTML(popupHtml);

      const marker = new maplibregl.Marker({
        element: pinEl,
        anchor: "bottom",
      })
        .setLngLat(coords)
        .setPopup(popup)
        .addTo(map);

      pinEl.addEventListener("click", () => {
        handleFlyToCluster(cluster);
      });

      markersRef.current.push(marker);
    });
  }, [clusters, activeStyle]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div
      className={`w-full bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm flex flex-col ${className}`}
    >
      {/* ── Top Bar with Cluster Quick Jump & Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-amber-50/50 border-b border-gray-200 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-gray-500 text-[11px] mr-1">Focus Apiary:</span>
          <button
            type="button"
            onClick={fitAllClusters}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              selectedClusterId === "all"
                ? "bg-amber-600 text-white shadow-xs font-bold"
                : "bg-white text-gray-700 hover:bg-amber-100 border border-gray-200"
            }`}
          >
            All India ({clusters.length})
          </button>
          {clusters.slice(0, 5).map((c) => {
            const isSelected = selectedClusterId === (c.id ?? c.name);
            return (
              <button
                key={c.id ?? c.name}
                type="button"
                onClick={() => handleFlyToCluster(c)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all truncate max-w-[140px] cursor-pointer ${
                  isSelected
                    ? "bg-amber-600 text-white shadow-xs font-bold"
                    : "bg-white text-gray-700 hover:bg-amber-100 border border-gray-200"
                }`}
                title={c.name}
              >
                {c.name?.split(" ")[0] || c.district}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={fitAllClusters}
            title="Reset Map View"
            className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-gray-100 text-gray-700 rounded-lg border border-gray-200 text-xs font-medium shadow-2xs transition-colors cursor-pointer"
          >
            <RotateCcw size={12} className="text-amber-600" />
            <span>Reset View</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title="Fullscreen Mode"
            className="p-1.5 bg-white hover:bg-gray-100 text-gray-700 rounded-lg border border-gray-200 shadow-2xs transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* ── Interactive Map Container Canvas ── */}
      <div className="relative w-full" style={{ height }}>
        <div ref={containerRef} className="w-full h-full" />

        {/* ── OpenFreeMap Official Attribution (Bottom Right) ── */}
        <div className="absolute bottom-1 right-1 z-10 px-2 py-0.5 bg-white/80 backdrop-blur-xs rounded text-[11px] text-gray-600 shadow-2xs pointer-events-auto border border-black/5 flex items-center gap-1">
          <a
            href="https://openfreemap.org"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-gray-700 hover:underline"
          >
            OpenFreeMap
          </a>
          <span>©</span>
          <a
            href="https://www.openmaptiles.org/"
            target="_blank"
            rel="noreferrer"
            className="hover:underline text-gray-600"
          >
            OpenMapTiles
          </a>
          <span>Data from</span>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="hover:underline text-gray-600"
          >
            OpenStreetMap
          </a>
        </div>
      </div>

      {/* ── Exact OpenFreeMap Style Switcher Buttons (as seen on openfreemap.org) ── */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-3 bg-white border-t border-gray-200">
        {OPENFREEMAP_STYLES.map((st) => {
          const isSelected = activeStyle === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleSelectStyle(st.id)}
              className={`text-white text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-md transition-all cursor-pointer shadow-xs ${
                isSelected
                  ? "bg-[#4892d9] ring-2 ring-blue-300 ring-offset-1 font-bold shadow-md"
                  : "bg-[#2f5f8b] hover:bg-[#4892d9]"
              }`}
            >
              {st.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}