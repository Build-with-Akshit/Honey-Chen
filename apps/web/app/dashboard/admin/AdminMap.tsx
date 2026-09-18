"use client";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Popup,
  CircleMarker,
  useMap,
} from "react-leaflet";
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
};

const getCoordinates = (cluster: Cluster): [number, number] => {
  const district = (cluster.district || "").toLowerCase();
  const state = (cluster.state || "").toLowerCase();

  if (district.includes("sonipat")) {
    return [28.9931, 77.0151];
  }

  if (
    district.includes("south 24 parganas") ||
    state.includes("west bengal")
  ) {
    return [22.1350, 88.4010];
  }

  if (
    district.includes("nainital") ||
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
    state.includes("jammu")
  ) {
    return [33.8740, 74.8990];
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
        padding: [30, 30],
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

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-[400px] w-full bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
        Loading Map...
      </div>
    );
  }

  return (
    <div className="h-[400px] w-full rounded-xl overflow-hidden border border-gray-200 relative z-0">
      <MapContainer
        center={[22.9734, 78.6569]}
        zoom={4}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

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
                fillOpacity: 0.6,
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