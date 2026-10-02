"use client";

import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { honeyApi } from "@/lib/api";
import Link from "next/link";
import { BatchTable } from "./[...slug]/page";
import BeeLoader from "@/components/ui/BeeLoader";
import {
  Boxes,
  Clock,
  CheckCircle2,
  Scale,
  FlaskConical,
  Microscope,
  FileCheck2,
  Truck,
  Navigation,
  Building2,
  ShoppingCart,
  Hourglass,
  Store,
  DollarSign,
  ArrowDownToLine,
  Factory,
  QrCode,
  ChevronRight,
  ShieldCheck,
  Zap,
} from "lucide-react";

export default function SupplyChainDashboard() {
  const { user } = useAuth();
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBatches: 0,
    pendingAction: 0,
    completed: 0,
    totalKg: "0.0",
  });

  const fetchData = async () => {
    if (!user) return;
    try {
      const [batchesRes, statsRes] = await Promise.all([
        honeyApi.getBatches(),
        fetch("/api/stats", { cache: "no-store" }).then((res) => res.json()),
      ]);
      setBatches(batchesRes);
      if (statsRes.supplyChain) setStats(statsRes.supplyChain);
    } catch (err) {
      console.error("Error fetching data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    let timer: NodeJS.Timeout;

    const pollData = async () => {
      await fetchData();
      if (isMounted) {
        timer = setTimeout(pollData, 10000); // Poll every 10s AFTER previous request finishes
      }
    };

    if (user) {
      pollData();
    }

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Welcome & Facility Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Welcome, {user.name}
            </h1>
            {user.role === "PROCESSOR" && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-300 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Facility Active</span>
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-gray-500">
            Real-time operations, custody tracking, and blockchain ledger for your {user.role.toLowerCase()} facility.
          </p>
        </div>

        {user.role === "PROCESSOR" && (
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/supply-chain/incoming"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs transition-all active:scale-[0.98]"
            >
              <ArrowDownToLine className="w-4 h-4" />
              <span>Incoming Raw Honey</span>
            </Link>
          </div>
        )}
      </div>

      {/* Dynamic Summary Widgets based on Role */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {user.role === "PROCESSOR" && (
          <>
            <Widget title="Total Batches" value={stats.totalBatches.toString()} icon={Boxes} subtitle="Inward & processing inventory" color="amber" loading={loading} />
            <Widget title="Pending Actions" value={stats.pendingAction.toString()} icon={Clock} subtitle="Awaiting custody acceptance" color="orange" loading={loading} />
            <Widget title="Processed" value={stats.completed.toString()} icon={CheckCircle2} subtitle="Batches ready for dispatch" color="emerald" loading={loading} />
            <Widget title="Total Volume" value={`${stats.totalKg} kg`} icon={Scale} subtitle="Total verified honey mass" color="blue" loading={loading} />
          </>
        )}
        {user.role === "LAB" && (
          <>
            <Widget title="Total Tests" value={stats.totalBatches.toString()} icon={FlaskConical} subtitle="All sample submissions" color="purple" loading={loading} />
            <Widget title="Pending Lab Review" value={stats.pendingAction.toString()} icon={Microscope} subtitle="Awaiting spectrum test" color="amber" loading={loading} />
            <Widget title="Tests Completed" value={stats.completed.toString()} icon={FileCheck2} subtitle="Certified reports issued" color="emerald" loading={loading} />
            <Widget title="Volume Tested" value={`${stats.totalKg} kg`} icon={Scale} subtitle="Certified volume" color="blue" loading={loading} />
          </>
        )}
        {user.role === "DISTRIBUTOR" && (
          <>
            <Widget title="Total Shipments" value={stats.totalBatches.toString()} icon={Truck} subtitle="Total transport dispatches" color="blue" loading={loading} />
            <Widget title="In Transit" value={stats.pendingAction.toString()} icon={Navigation} subtitle="Active on the road" color="amber" loading={loading} />
            <Widget title="Delivered" value={stats.completed.toString()} icon={Building2} subtitle="Warehouse arrivals" color="emerald" loading={loading} />
            <Widget title="Volume Handled" value={`${stats.totalKg} kg`} icon={Scale} subtitle="Total tonnage moved" color="purple" loading={loading} />
          </>
        )}
        {user.role === "WHOLESALER" && (
          <>
            <Widget title="My Purchases" value={stats.totalBatches.toString()} icon={ShoppingCart} subtitle="All trade lots bought" color="amber" loading={loading} />
            <Widget title="Pending Receipt" value={stats.pendingAction.toString()} icon={Hourglass} subtitle="In transit to warehouse" color="orange" loading={loading} />
            <Widget title="Inventory Ready" value={stats.completed.toString()} icon={Building2} subtitle="In commercial storage" color="emerald" loading={loading} />
            <Widget title="Total Volume" value={`${stats.totalKg} kg`} icon={Scale} subtitle="Total lot weight" color="blue" loading={loading} />
          </>
        )}
        {user.role === "RETAILER" && (
          <>
            <Widget title="Total Stock" value={stats.totalBatches.toString()} icon={Store} subtitle="Store shelves & backroom" color="emerald" loading={loading} />
            <Widget title="Pending Delivery" value={stats.pendingAction.toString()} icon={Boxes} subtitle="Inward consignments" color="amber" loading={loading} />
            <Widget title="Finalized Sales" value={stats.completed.toString()} icon={DollarSign} subtitle="Consumer sales signed" color="purple" loading={loading} />
            <Widget title="Volume Received" value={`${stats.totalKg} kg`} icon={Scale} subtitle="Retail packaged weight" color="blue" loading={loading} />
          </>
        )}
      </div>

      {/* Quick Access Pipeline (for Processor) */}
      {user.role === "PROCESSOR" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
          <Link
            href="/dashboard/supply-chain/incoming"
            className="flex items-center gap-3 sm:gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-200/80 shadow-xs hover:border-amber-400 hover:shadow-md transition-all group min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform border border-amber-200/60">
              <ArrowDownToLine className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-black text-amber-800 bg-amber-100/80 px-1.5 py-0.5 rounded font-mono shrink-0">
                  01
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-amber-700 transition-colors truncate">
                  Incoming Raw Honey
                </h4>
              </div>
              <p className="text-[11px] text-gray-500 truncate">Inspect and accept beekeeper transfers</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
          </Link>

          <Link
            href="/dashboard/supply-chain/processing"
            className="flex items-center gap-3 sm:gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-200/80 shadow-xs hover:border-blue-400 hover:shadow-md transition-all group min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform border border-blue-200/60">
              <Factory className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-black text-blue-800 bg-blue-100/80 px-1.5 py-0.5 rounded font-mono shrink-0">
                  02
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-blue-700 transition-colors truncate">
                  Processing Queue
                </h4>
              </div>
              <p className="text-[11px] text-gray-500 truncate">Heating &lt;45°C, filtration, lab sampling</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
          </Link>

          <Link
            href="/dashboard/supply-chain/processed"
            className="flex items-center gap-3 sm:gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white border border-gray-200/80 shadow-xs hover:border-emerald-400 hover:shadow-md transition-all group min-w-0 md:col-span-2 xl:col-span-1"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform border border-emerald-200/60">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-black text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded font-mono shrink-0">
                  03
                </span>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-emerald-700 transition-colors truncate">
                  Packaging & QR Generation
                </h4>
              </div>
              <p className="text-[11px] text-gray-500 truncate">Generate Honey Bottle QR stickers & trace links</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
          </Link>
        </div>
      )}

      {/* Main Activity Section */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-gray-900">
            {user.role === "WHOLESALER"
              ? "My Purchased Batches"
              : user.role === "RETAILER"
              ? "My Store Inventory"
              : "Recent Batch Activity & Custody"}
          </h2>
          <span className="text-xs text-gray-500 font-medium">{batches.length} batches total</span>
        </div>

        <div className="bg-white rounded-2xl shadow-xs border border-gray-200/90 overflow-hidden">
          {loading ? (
            <BeeLoader fullScreen={false} message="Syncing with Blockchain Ledger..." />
          ) : (
            <BatchTable
              batches={batches}
              user={user}
              emptyMessage="No batches in your custody yet."
              onRefresh={fetchData}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Widget({
  title,
  value,
  icon: Icon,
  subtitle,
  color = "amber",
  loading = false,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  subtitle?: string;
  color?: "amber" | "orange" | "emerald" | "blue" | "purple";
  loading?: boolean;
}) {
  const colorMap = {
    amber: { bg: "bg-amber-500/10", text: "text-amber-700", border: "border-amber-200/60" },
    orange: { bg: "bg-orange-500/10", text: "text-orange-700", border: "border-orange-200/60" },
    emerald: { bg: "bg-emerald-500/10", text: "text-emerald-700", border: "border-emerald-200/60" },
    blue: { bg: "bg-blue-500/10", text: "text-blue-700", border: "border-blue-200/60" },
    purple: { bg: "bg-purple-500/10", text: "text-purple-700", border: "border-purple-200/60" },
  };

  const c = colorMap[color] || colorMap.amber;

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-200/80 transition-all shadow-xs hover:shadow-md hover:border-gray-300 group">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-gray-400 text-[11px] font-bold uppercase tracking-wider">{title}</h3>
        <div className={`w-8 h-8 rounded-xl ${c.bg} ${c.text} flex items-center justify-center transition-transform group-hover:scale-105 border ${c.border}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      {loading ? (
        <div className="h-8 w-24 rounded-lg skeleton my-0.5" />
      ) : (
        <p className="text-2xl font-extrabold text-gray-900 tracking-tight">{value}</p>
      )}
      {subtitle && <p className="text-[11px] text-gray-500 mt-1 truncate">{subtitle}</p>}
    </div>
  );
}
