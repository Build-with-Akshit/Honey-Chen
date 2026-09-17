"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { MapPin, Box, Scale, Wallet } from "lucide-react";



export default function AdminBeekeepersPage() {
  const [beekeepers, setBeekeepers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBeekeepers = async () => {
      try {
        const res = await fetch("/api/admin/beekeepers", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setBeekeepers(data);
        } else {
          setBeekeepers([]);
        }
      } catch (err) {
        console.error("Failed to fetch beekeepers", err);
        setBeekeepers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBeekeepers();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
          Registered Beekeepers
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Directory of beekeepers verified under KVIC Honey Mission
        </p>
      </div>

      <Card className="!p-0 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center items-center">
            <div className="w-8 h-8 rounded-full border-[3px] border-[var(--honey-500)] border-t-transparent animate-spin" />
          </div>
        ) : beekeepers.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-[var(--text-muted)] font-medium">No registered beekeepers found.</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Beekeepers will appear here once they register on the platform.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-default)]">
            {beekeepers.map((b) => (
              <div key={b.id} className="p-5 flex flex-wrap items-center justify-between gap-3 hover:bg-[var(--bg-muted)] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--honey-400)] to-[var(--honey-600)] flex items-center justify-center text-white font-bold text-sm">
                    {b.name?.charAt(0) || "B"}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[var(--text-primary)]">{b.name}</h3>
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                      <MapPin size={10} />
                      {b.cluster} · {b.district}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] font-mono mt-0.5 flex items-center gap-1">
                      <Wallet size={10} />
                      {b.wallet}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-xs">
                  <div className="text-right">
                    <span className="text-[var(--text-muted)] block text-[10px] flex items-center gap-1 justify-end">
                      <Box size={10} />
                      Hives
                    </span>
                    <span className="font-bold text-[var(--text-primary)]">{b.hives}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[var(--text-muted)] block text-[10px] flex items-center gap-1 justify-end">
                      <Scale size={10} />
                      Production
                    </span>
                    <span className="font-bold text-[var(--honey-600)]">{b.honey}</span>
                  </div>
                  <StatusBadge state="pass" label={b.status || "VERIFIED"} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
