"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, GeoJSON } from "react-leaflet";
import type { GeoJsonObject } from "geojson";
import "leaflet/dist/leaflet.css";

const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  Sonipat: { lat: 28.9931, lng: 77.0151 },
  Moradabad: { lat: 28.8386, lng: 78.7733 },
  Alwar: { lat: 27.553, lng: 76.6346 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Kangra: { lat: 32.0998, lng: 76.2691 },
  Ranchi: { lat: 23.3441, lng: 85.3096 },
  Dehradun: { lat: 30.3165, lng: 78.0322 },
  Muzaffarpur: { lat: 26.1209, lng: 85.3647 },
  Sundarbans: { lat: 21.9497, lng: 89.1833 },
};

const DEFAULT_CLUSTERS = [
  { name: "Sonipat Honey Cluster", lat: 28.9931, lng: 77.0151, hives: 1200, health: 87, production: 4.8, status: "HEALTHY" },
  { name: "Moradabad Cluster", lat: 28.8386, lng: 78.7733, hives: 890, health: 82, production: 3.6, status: "WARNING" },
  { name: "Alwar Cluster", lat: 27.5530, lng: 76.6346, hives: 1450, health: 90, production: 5.2, status: "HEALTHY" },
  { name: "Pune Cluster", lat: 18.5204, lng: 73.8567, hives: 680, health: 65, production: 1.8, status: "CRITICAL" },
  { name: "Kangra Cluster", lat: 32.0998, lng: 76.2691, hives: 940, health: 88, production: 3.9, status: "HEALTHY" },
  { name: "Ranchi Cluster", lat: 23.3441, lng: 85.3096, hives: 520, health: 81, production: 2.1, status: "WARNING" },
];

export default function GISMap() {
  const [indiaGeoJson, setIndiaGeoJson] = useState<GeoJsonObject | null>(null);
  const [clusters, setClusters] = useState<any[]>(DEFAULT_CLUSTERS);

  useEffect(() => {
    fetch("/data/india-boundary.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load boundary");
        return res.json();
      })
      .then((data) => setIndiaGeoJson(data))
      .catch((err) => console.warn("Could not load boundary:", err));

    fetch("/api/clusters")
      .then((res) => (res.ok ? res.json() : null))
      .then((dbClusters) => {
        if (Array.isArray(dbClusters) && dbClusters.length > 0) {
          const mapped = dbClusters.map((c: any) => {
            const district = c.district || c.name.split(" ")[0];
            const coords = DISTRICT_COORDS[district] || { lat: 28.6139, lng: 77.209 };
            const health = typeof c.avgHealth === "number" ? c.avgHealth : 0;
            const status = health >= 85 ? "HEALTHY" : health >= 75 ? "WARNING" : "CRITICAL";
            return {
              name: c.name,
              lat: coords.lat,
              lng: coords.lng,
              hives: typeof c.totalHives === "number" ? c.totalHives : (Array.isArray(c.hives) ? c.hives.length : 0),
              health,
              production: Number(c.totalProductionTons || 0),
              status,
            };
          });
          setClusters(mapped);
        }
      })
      .catch((err) => console.warn("Could not load clusters from API:", err));
  }, []);

  return (
    <MapContainer
      center={[23.0, 78.0]}
      zoom={5}
      className="w-full h-full rounded-xl z-0"
      zoomControl={false}
      scrollWheelZoom={false}
    >
      {/* 100% Free Clean 2D OpenStreetMap Basemap (Zero API key required, Zero watermark) */}
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        className="clean-osm-tiles"
        maxZoom={19}
      />

      {indiaGeoJson && (
        <GeoJSON
          key="gis-india-boundary"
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

      {clusters.map((cluster, i) => {
        const color = cluster.status === "HEALTHY" ? "#22c55e" : cluster.status === "WARNING" ? "#f59e0b" : "#ef4444";
        const fillColor = cluster.status === "HEALTHY" ? "#15803d" : cluster.status === "WARNING" ? "#b45309" : "#b91c1c";

        return (
          <CircleMarker
            key={i}
            center={[cluster.lat, cluster.lng]}
            radius={Math.sqrt(cluster.hives) / 2}
            pathOptions={{
              color: color,
              fillColor: fillColor,
              fillOpacity: 0.6,
              weight: 2
            }}
          >
            <Tooltip
              direction="top"
              offset={[0, -10]}
              opacity={1}
              className="custom-leaflet-tooltip"
            >
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-gray-900 border-b pb-1 mb-2">{cluster.name}</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500 block">Active Hives</span>
                    <span className="font-bold">{cluster.hives.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Avg Health</span>
                    <span className={`font-bold ${cluster.health >= 85 ? "text-green-600" :
                        cluster.health >= 75 ? "text-amber-600" : "text-red-600"
                      }`}>{cluster.health}%</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500 block">Status</span>
                    <span className="font-bold">{cluster.status}</span>
                  </div>
                </div>
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
