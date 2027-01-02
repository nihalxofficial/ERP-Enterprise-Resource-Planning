"use client";

import { useState } from "react";
import { Tabs } from "@heroui/react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, ShieldCheck } from "lucide-react";
import type { DashboardData, DeliveryRatioMetric, SalesPeriod } from "@/types";
import FormulaHint from "@/components/ui/FormulaHint";
import { formatMoney, RATIO_BAR_STYLES, SourceBadge } from "./dashboard-shared";

const DELIVERY_PIE_COLORS = ["#10b981", "#f43f5e", "#f59e0b"];

export function SalesAnalytics({
  sales,
  salesAvailable,
  salesNote,
  currencySymbol,
}: {
  sales: DashboardData["sales"];
  salesAvailable: boolean;
  salesNote?: string;
  currencySymbol: string;
}) {
  const [period, setPeriod] = useState<SalesPeriod>("daily");
  const activeSales = sales[period];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card lg:col-span-2">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Sales Analytics
            </h3>
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Daily, Weekly, and Monthly sales performance in {currencySymbol}
          </p>
        </div>
        <Tabs
          aria-label="Sales period"
          selectedKey={period}
          onSelectionChange={(key) => setPeriod(key as SalesPeriod)}
          variant="secondary"
        >
          <Tabs.ListContainer>
            <Tabs.List className="rounded-xl bg-slate-100/80 p-1 ring-1 ring-slate-200/60">
              <Tabs.Tab
                id="daily"
                className="cursor-pointer rounded-lg px-3.5 text-[11px] font-semibold"
              >
                Daily
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab
                id="weekly"
                className="cursor-pointer rounded-lg px-3.5 text-[11px] font-semibold"
              >
                Weekly
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab
                id="monthly"
                className="cursor-pointer rounded-lg px-3.5 text-[11px] font-semibold"
              >
                Monthly
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
        </Tabs>
      </div>

      <div className="p-3 pt-5 sm:p-5 sm:pt-6">
        {salesAvailable ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activeSales}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.32} />
                    <stop offset="55%" stopColor="#8b5cf6" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient
                    id="salesStroke"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="50%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 6"
                  stroke="#e2e8f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#64748b", fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={58}
                  tickFormatter={(value: number) =>
                    value >= 100000
                      ? `${currencySymbol}${(value / 100000).toFixed(1)}L`
                      : `${currencySymbol}${Math.round(value / 1000)}k`
                  }
                />
                <Tooltip
                  cursor={{
                    stroke: "#a5b4fc",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload || payload.length === 0) {
                      return null;
                    }
                    return (
                      <div className="rounded-xl border border-slate-200/80 bg-white/95 px-3 py-2 soft-card">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {String(label ?? "")}
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                          {formatMoney(
                            Number(payload[0]?.value ?? 0),
                            currencySymbol,
                          )}
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="url(#salesStroke)"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#salesFill)"
                  dot={false}
                  activeDot={{
                    r: 5,
                    strokeWidth: 3,
                    stroke: "#ffffff",
                    fill: "#6366f1",
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-72 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200/80 bg-white/60 soft-inset px-6 text-center">
            <BarChart3 className="h-8 w-8 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">
              Sales data unavailable
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-slate-500">
              {salesNote ?? ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function DeliveryAnalytics({
  delivery,
  note,
  rangeLabel,
  parcelCounts,
}: {
  delivery: DeliveryRatioMetric[];
  note: string;
  rangeLabel: string;
  parcelCounts?: {
    total: number;
    pending: number;
    returnRequests: number;
  };
}) {
  const available = delivery.filter((item) => item.percentage !== null);
  const allAvailable = delivery.length > 0 && available.length === delivery.length;
  const success = delivery[0]?.percentage ?? 0;
  const totalBooked = parcelCounts?.total ?? 0;
  const awaitingOutcome =
    (parcelCounts?.pending ?? 0) + (parcelCounts?.returnRequests ?? 0);
  const hasBookedParcels = Boolean(parcelCounts && totalBooked > 0);
  const zeroRate = !allAvailable && hasBookedParcels && available.length === 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      <div className="border-b border-slate-100 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-slate-900">
                Delivery &amp; Order Analytics
              </h3>
              <SourceBadge source="sf" />
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Outcome share by booking date · {rangeLabel}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </div>
        </div>
      </div>

      <div className="space-y-5 p-5 pt-4">
        {allAvailable ? (
          <div className="relative h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={delivery.map((item) => ({
                    label: item.label,
                    percentage: item.percentage ?? 0,
                  }))}
                  dataKey="percentage"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={72}
                  paddingAngle={5}
                  cornerRadius={6}
                  stroke="none"
                >
                  {delivery.map((item, index) => (
                    <Cell
                      key={item.label}
                      fill={DELIVERY_PIE_COLORS[index]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) {
                      return null;
                    }
                    return (
                      <div className="rounded-xl border border-slate-200/80 bg-white/95 px-3 py-2 soft-card">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {String(payload[0]?.name ?? "")}
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {Number(payload[0]?.value ?? 0)}%
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                {success}%
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Success
              </span>
            </div>
          </div>
        ) : (
          <div className="flex h-44 flex-col items-center justify-center gap-2">
            <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-[10px] border-slate-100 bg-white">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                {hasBookedParcels ? totalBooked : "—"}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {hasBookedParcels ? "Booked parcels" : "No data"}
              </span>
            </div>
            {hasBookedParcels && (
              <span className="text-center text-[11px] font-medium text-slate-500">
                {awaitingOutcome > 0
                  ? `${awaitingOutcome} parcel${awaitingOutcome === 1 ? "" : "s"} still awaiting a final outcome`
                  : "No resolved deliveries yet"}
              </span>
            )}
          </div>
        )}

        <div className="space-y-4">
          {delivery.map((ratio) => {
            const barStyle = RATIO_BAR_STYLES[ratio.tone];
            const hasValue = ratio.percentage !== null;

            return (
              <div
                key={ratio.label}
                className="space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        hasValue ? barStyle.dot : "bg-slate-300"
                      }`}
                    />
                    {ratio.label}
                    <FormulaHint label={ratio.label} formula={ratio.note} />
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      hasValue || zeroRate ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {hasValue
                      ? `${ratio.percentage}%`
                      : zeroRate
                        ? "0%"
                        : "—"}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/60">
                  {hasValue && (ratio.percentage ?? 0) > 0 && (
                    <div
                      className={`h-full rounded-full ${barStyle.bar}`}
                      style={{ width: `${ratio.percentage}%` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[10px] leading-relaxed text-slate-400">{note}</p>
      </div>
    </div>
  );
}
