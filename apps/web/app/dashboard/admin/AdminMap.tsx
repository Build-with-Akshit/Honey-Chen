"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Maximize2, Minimize2, RotateCcw, Layers, Compass } from "lucide-react";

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
  initialStyle?: "liberty" | "positron" | "bright" | "dark";
}

// OpenFreeMap vector tile style endpoints (Free, ultra-fast CDN, no API key needed)
export const OPENFREEMAP_STYLES = [
  {
    id: "liberty",
    name: "Liberty (Vector)",
    tag: "Detailed",
    url: "https://tiles.openfreemap.org/styles/liberty",
  },
  {
    id: "positron",
    name: "Positron (Light)",
    tag: "Minimal",
    url: "https://tiles.openfreemap.org/styles/positron",
  },
  {
    id: "bright",
    name: "Bright",
    tag: "Vibrant",
    url: "https://tiles.openfreemap.org/styles/bright",
  },
  {
    id: "dark",
    name: "Dark Mode",
    tag: "Night",
    url: "https://tiles.openfreemap.org/styles/dark",
  },
] as const;

/**
 * Returns [longitude, latitude] for MapLibre GL standard GeoJSON ordering.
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
    name.includes("sunderbans")
  ) {
    return [88.4010, 22.1350];
  }
  if (
    district.includes("nainital") ||
    state.includes("uttarakhand") ||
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
    name.includes("kangra")
  ) {
    return [76.2691, 32.0998];
  }
  if (
    district.includes("pulwama") ||
    state.includes("jammu") ||
    state.includes("kashmir") ||
    name.includes("pulwama")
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

  // Geographic center of India
  return [78.6569, 22.9734];
};

export default function AdminMap({
  clusters,
  height = "420px",
  className = "",
  initialStyle = "liberty",
}: AdminMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [activeStyle, setActiveStyle] = useState<string>(initialStyle);
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [styleDropdownOpen, setStyleDropdownOpen] = useState(false);

  // Helper to fit bounds to clusters
  const fitAllClusters = useCallback(() => {
    const map = mapRef.current;
    if (!map || clusters.length === 0) return;

    const points = clusters.map(getClusterCoordinates);
    if (points.length === 0) return;

    if (points.length === 1) {
      map.flyTo({ center: points[0], zoom: 8, duration: 1000 });
      return;
    }

    const bounds = new maplibregl.LngLatBounds();
    points.forEach((pt) => bounds.extend(pt));

    map.fitBounds(bounds, {
      padding: { top: 60, bottom: 60, left: 60, right: 60 },
      maxZoom: 10,
      duration: 1200,
    });
  }, [clusters]);

  // Initialize MapLibre GL with OpenFreeMap Vector Tiles
  useEffect(() => {
    if (!containerRef.current) return;

    const currentStyleConfig =
      OPENFREEMAP_STYLES.find((s) => s.id === activeStyle) ||
      OPENFREEMAP_STYLES[0];

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: currentStyleConfig.url,
      center: [78.6569, 22.9734], // Center of India [lng, lat]
      zoom: 4.3,
      minZoom: 3,
      maxZoom: 17,
      attributionControl: false, // Handled with custom sleek attribution
    });

    mapRef.current = map;

    // Add navigation controls (zoom in / zoom out)
    const navControl = new maplibregl.NavigationControl({
      showCompass: true,
      visualizePitch: true,
    });
    map.addControl(navControl, "top-right");

    map.on("load", () => {
      fitAllClusters();
    });

    // ResizeObserver ensures canvas always fills the card even if layout reshapes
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
  }, []); // Run once on mount

  // Update style when user toggles OpenFreeMap style
  const changeStyle = (styleId: string) => {
    const target = OPENFREEMAP_STYLES.find((s) => s.id === styleId);
    if (!target || !mapRef.current) return;

    setActiveStyle(styleId);
    setStyleDropdownOpen(false);
    mapRef.current.setStyle(target.url);
  };

  // Synchronize HTML cluster markers when clusters or map change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    clusters.forEach((cluster, idx) => {
      const coords = getClusterCoordinates(cluster);
      const health = cluster.avgHealth ?? 85;
      const isHealthy = health >= 85;
      const isWarning = health >= 75 && health < 85;

      const primaryColor = isHealthy ? "#10b981" : isWarning ? "#f59e0b" : "#ef4444";
      const badgeBg = isHealthy ? "bg-emerald-500" : isWarning ? "bg-amber-500" : "bg-red-500";
      const ringBg = isHealthy
        ? "rgba(16, 185, 129, 0.35)"
        : isWarning
        ? "rgba(245, 158, 11, 0.35)"
        : "rgba(239, 68, 68, 0.35)";

      // Create Custom Marker DOM Element
      const markerEl = document.createElement("div");
      markerEl.className = "honey-cluster-marker group cursor-pointer select-none";
      markerEl.style.width = "42px";
      markerEl.style.height = "42px";
      markerEl.style.position = "relative";
      markerEl.style.display = "flex";
      markerEl.style.alignItems = "center";
      markerEl.style.justifyContent = "center";

      markerEl.innerHTML = `
        <div style="position: absolute; inset: 0; border-radius: 9999px; background: ${ringBg}; animation: mapPulse 2.2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="position: relative; z-index: 10; width: 34px; height: 34px; border-radius: 9999px; background: linear-gradient(135deg, #fffbeb, #fed7aa); border: 2.5px solid ${primaryColor}; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(0,0,0,0.22); transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);">
          <span style="font-size: 16px; line-height: 1;">🍯</span>
        </div>
        <div style="position: absolute; bottom: -4px; z-index: 20; background: ${primaryColor}; color: white; font-size: 9px; font-weight: 800; padding: 1px 5px; border-radius: 9999px; box-shadow: 0 1px 4px rgba(0,0,0,0.25); white-space: nowrap; font-family: monospace;">
          ${health}%
        </div>
      `;

      // Rich Pop-up Card
      const popupContent = `
        <div style="font-family: system-ui, -apple-system, sans-serif; padding: 4px; min-width: 230px;">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; border-bottom: 1px solid #f3f4f6; padding-bottom: 8px; margin-bottom: 8px;">
            <div>
              <h4 style="font-weight: 800; font-size: 13px; color: #111827; margin: 0; line-height: 1.2;">
                ${cluster.name || "KVIC Apiary Cluster"}
              </h4>
              <p style="font-size: 11px; color: #6b7280; margin: 3px 0 0 0;">
                ${cluster.district ? `${cluster.district}, ` : ""}${cluster.state || "India"}
              </p>
            </div>
            <span style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; padding: 2px 7px; border-radius: 9999px; background: ${
              isHealthy ? "#ecfdf5" : isWarning ? "#fffbeb" : "#fef2f2"
            }; color: ${
              isHealthy ? "#065f46" : isWarning ? "#92400e" : "#991b1b"
            }; border: 1px solid ${
              isHealthy ? "#a7f3d0" : isWarning ? "#fde68a" : "#fecaca"
            };">
              ${isHealthy ? "Optimal" : isWarning ? "Watch" : "Alert"}
            </span>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 11px; margin-bottom: 8px;">
            <div style="background: #f9fafb; padding: 6px 8px; border-radius: 8px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Beekeepers</span>
              <span style="font-weight: 700; color: #111827; font-size: 12px;">${
                cluster.totalBeekeepers ?? 0
              }</span>
            </div>
            <div style="background: #f9fafb; padding: 6px 8px; border-radius: 8px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Smart Hives</span>
              <span style="font-weight: 700; color: #111827; font-size: 12px;">${
                cluster.totalHives ?? 0
              }</span>
            </div>
            <div style="background: #f9fafb; padding: 6px 8px; border-radius: 8px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Colony Health</span>
              <span style="font-weight: 800; color: ${primaryColor}; font-size: 12px;">${health}%</span>
            </div>
            <div style="background: #f9fafb; padding: 6px 8px; border-radius: 8px; border: 1px solid #f3f4f6;">
              <span style="color: #6b7280; font-size: 10px; display: block;">Tracked Honey</span>
              <span style="font-weight: 700; color: #92400e; font-size: 12px;">${
                cluster.totalProductionTons ?? cluster.batches ?? 0
              } T</span>
            </div>
          </div>

          <div style="display: flex; items-center; justify-content: space-between; font-size: 10px; color: #6b7280; padding-top: 6px; border-top: 1px solid #f3f4f6;">
            <span style="display: flex; align-items: center; gap: 4px;">
              <span style="width: 6px; height: 6px; border-radius: 9999px; background: #10b981; display: inline-block;"></span>
              <span>IoT Edge Active</span>
            </span>
            <span style="color: #b45309; font-weight: 600;">OpenFreeMap Vector</span>
          </div>
        </div>
      `;

      const popup = new maplibregl.Popup({
        offset: 22,
        closeButton: true,
        closeOnClick: false,
        className: "custom-maplibre-popup",
      }).setHTML(popupContent);

      const marker = new maplibregl.Marker({
        element: markerEl,
        anchor: "center",
      })
        .setLngLat(coords)
        .setPopup(popup)
        .addTo(map);

      markerEl.addEventListener("click", () => {
        setSelectedCluster(cluster);
        map.flyTo({
          center: coords,
          zoom: Math.max(map.getZoom(), 7.5),
          duration: 900,
        });
      });

      markersRef.current.push(marker);
    });
  }, [clusters]);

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
      className={`relative w-full rounded-2xl overflow-hidden border border-[var(--border-default)] shadow-sm bg-[var(--bg-paper)] transition-all ${className}`}
      style={{ height }}
    >
      {/* ── Top Floating Overlay Toolbar ── */}
      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 pointer-events-auto">
        {/* Style Selector Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setStyleDropdownOpen(!styleDropdownOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-md border border-gray-200/90 text-gray-800 rounded-xl text-xs font-bold shadow-md hover:bg-white hover:border-amber-300 transition-all cursor-pointer"
          >
            <Layers size={14} className="text-amber-600" />
            <span className="capitalize">{activeStyle}</span>
            <span className="text-[10px] text-gray-400">▼</span>
          </button>

          {styleDropdownOpen && (
            <div className="absolute top-full left-0 mt-1.5 w-44 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-30 divide-y divide-gray-100">
              <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                OpenFreeMap Styles
              </div>
              <div className="py-1">
                {OPENFREEMAP_STYLES.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => changeStyle(st.id)}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-amber-50 cursor-pointer transition-colors ${
                      activeStyle === st.id
                        ? "font-bold text-amber-700 bg-amber-50/70"
                        : "text-gray-700"
                    }`}
                  >
                    <span>{st.name}</span>
                    <span className="text-[9px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                      {st.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Fit / Recenter Button */}
        <button
          type="button"
          onClick={fitAllClusters}
          title="Fit All Honey Clusters"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/95 backdrop-blur-md border border-gray-200/90 text-gray-800 rounded-xl text-xs font-bold shadow-md hover:bg-white hover:border-amber-300 transition-all cursor-pointer"
        >
          <RotateCcw size={13} className="text-amber-600" />
          <span>Fit All</span>
        </button>

        {/* Cluster count pill */}
        <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 bg-amber-50/90 backdrop-blur-md border border-amber-200/80 text-amber-900 rounded-xl text-[11px] font-bold shadow-xs">
          <span>📍</span>
          <span>{clusters.length} Monitored Clusters</span>
        </div>
      </div>

      {/* ── Right Floating Control ── */}
      <div className="absolute top-14 right-2.5 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={toggleFullscreen}
          title="Toggle Fullscreen"
          className="w-7 h-7 bg-white/95 hover:bg-white border border-gray-200/90 text-gray-700 rounded-lg shadow-md flex items-center justify-center cursor-pointer transition-all hover:text-amber-700"
        >
          {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        </button>
      </div>

      {/* ── Map Container Canvas ── */}
      <div ref={containerRef} className="w-full h-full" />

      {/* ── Sleek OpenFreeMap Attribution Footer ── */}
      <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1.5 px-2 py-1 bg-white/85 backdrop-blur-md border border-gray-200/60 rounded-lg text-[10px] text-gray-600 shadow-xs pointer-events-auto">
        <span className="font-semibold text-amber-700 flex items-center gap-1">
          <Compass size={11} /> OpenFreeMap
        </span>
        <span className="text-gray-300">•</span>
        <span>© OpenMapTiles</span>
        <span className="text-gray-300">•</span>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="hover:underline text-gray-500"
        >
          OpenStreetMap
        </a>
      </div>
    </div>
  );
}