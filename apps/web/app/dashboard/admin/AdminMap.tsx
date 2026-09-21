"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Popup,
  CircleMarker,
  GeoJSON,
  useMap,
} from "react-leaflet";
import type { GeoJsonObject } from "geojson";
import "leaflet/dist/leaflet.css";

type Cluster = {
  id?: number | string;
  name?: string;
  district?: string;
  state?: string;
  totalBeekeepers?: number;
  totalHives?: number;
  batches?: number;
  avgHealth?: number;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

const getCoordinates = (cluster: Cluster): [number, number] => {
  if (cluster.latitude && cluster.longitude) {
    const lat = Number(cluster.latitude);
    const lng = Number(cluster.longitude);
    if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
      return [lat, lng];
    }
  }

  const district = (cluster.district || "").toLowerCase();
  const state = (cluster.state || "").toLowerCase();

  if (
    district.includes("sonipat") ||
    district.includes("ganaur") ||
    district.includes("murthal")
  ) {
    return [28.9931, 77.0151];
  }

  if (
    district.includes("south 24 parganas") ||
    district.includes("sundarbans") ||
    state.includes("west bengal")
  ) {
    return [22.135, 88.401];
  }

  if (
    district.includes("nainital") ||
    district.includes("ramnagar") ||
    state.includes("uttarakhand")
  ) {
    return [29.3919, 79.4542];
  }

  if (
    district.includes("muzaffarpur") ||
    state.includes("bihar")
  ) {
    return [26.1209, 85.3647];
  }

  if (
    district.includes("shimla") ||
    district.includes("kangra") ||
    state.includes("himachal")
  ) {
    return [31.1048, 77.1734];
  }

  if (
    district.includes("pulwama") ||
    district.includes("kashmir") ||
    state.includes("jammu")
  ) {
    return [33.874, 74.899];
  }

  if (district.includes("moradabad")) {
    return [28.8386, 78.7733];
  }

  if (district.includes("alwar") || state.includes("rajasthan")) {
    return [27.553, 76.6346];
  }

  if (district.includes("pune") || state.includes("maharashtra")) {
    return [18.5204, 73.8567];
  }

  if (district.includes("ranchi") || state.includes("jharkhand")) {
    return [23.3441, 85.3096];
  }

  return [22.9734, 78.6569];
};

// Automatically moves the map so all markers are visible
function FitMapToClusters({ clusters }: { clusters: Cluster[] }) {
  const map = useMap();

  useEffect(() => {
    const points = clusters
      .map((cluster) => getCoordinates(cluster))
      .filter(
        (coord) =>
          Number.isFinite(coord[0]) && Number.isFinite(coord[1])
      );

    if (points.length > 0) {
      map.fitBounds(points, {
        padding: [35, 35],
        maxZoom: 6,
      });
    }
  }, [clusters, map]);

  return null;
}

export default function AdminMap({
  clusters,
}: {
  clusters: Cluster[];
}) {
  const [mounted, setMounted] = useState(false);
  const [indiaGeoJson, setIndiaGeoJson] = useState<GeoJsonObject | null>(null);

  useEffect(() => {
    setMounted(true);

    fetch("/data/india-boundary.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load India boundary");
        return res.json();
      })
      .then((data) => {
        setIndiaGeoJson(data);
      })
      .catch((err) => {
        console.warn("Could not load India boundary GeoJSON:", err);
      });
  }, []);

  if (!mounted) {
    return (
      <div className="h-[400px] w-full bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 font-medium text-sm">
        Loading Map...
      </div>
    );
  }

  return (
    <div className="h-[400px] w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
      {/* Map Legend Overlay */}
      <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 text-xs flex items-center gap-3 pointer-events-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
          <span className="text-slate-600 font-medium">Optimal (&ge;85%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
          <span className="text-slate-600 font-medium">Attention (&lt;85%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-amber-600 inline-block"></span>
          <span className="text-slate-600 font-medium">India Boundary</span>
        </div>
      </div>

      <MapContainer
        center={[22.9734, 78.6569]}
        zoom={4}
        style={{ height: "100%", width: "100%", backgroundColor: "#f8fafc" }}
        scrollWheelZoom={false}
      >
        {/* Clean Light 2D Basemap (CartoDB Positron - 100% Flat 2D, No 3D/Terrain) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={19}
        />

        {/* Survey of India Official Political Boundary Overlay */}
        {indiaGeoJson && (
          <GeoJSON
            key="india-boundary-overlay"
            data={indiaGeoJson}
            style={{
              color: "#d97706",
              weight: 1.8,
              opacity: 0.85,
              fillColor: "#fef3c7",
              fillOpacity: 0.04,
            }}
            interactive={false}
          />
        )}

        <FitMapToClusters clusters={clusters} />

        {clusters.map((cluster, index) => {
          const coords = getCoordinates(cluster);
          const health = cluster.avgHealth ?? 0;

          return (
            <CircleMarker
              key={cluster.id ?? `${cluster.name}-${index}`}
              center={coords}
              radius={Math.max(8, (cluster.batches ?? 0) / 2)}
              pathOptions={{
                color: health >= 85 ? "#059669" : "#d97706",
                fillColor: health >= 85 ? "#10b981" : "#f59e0b",
                fillOpacity: 0.7,
                weight: 2,
              }}
            >
              <Popup>
                <div className="font-sans">
                  <h3 className="font-bold text-gray-900">
                    {cluster.name}
                  </h3>

                  <p className="text-xs text-gray-500 mb-2">
                    {cluster.state}
                  </p>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                    <span className="text-gray-500">
                      Beekeepers:
                    </span>
                    <span className="font-semibold">
                      {cluster.totalBeekeepers ?? 0}
                    </span>

                    <span className="text-gray-500">
                      Hives:
                    </span>
                    <span className="font-semibold">
                      {cluster.totalHives ?? 0}
                    </span>

                    <span className="text-gray-500">
                      Health:
                    </span>
                    <span
                      className={`font-bold ${
                        health >= 85
                          ? "text-green-600"
                          : "text-amber-600"
                      }`}
                    >
                      {health}%
                    </span>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}