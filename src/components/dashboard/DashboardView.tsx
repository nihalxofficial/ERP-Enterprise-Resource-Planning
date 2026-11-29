"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Truck,
  Wallet,
  Wifi,
  WifiOff,
  XCircle,
} from "lucide-react";
import type {
  DashboardData,
  DeliveryRatioMetric,
  FinancialMetric,
  MetricSource,
  MetricTone,
  OrderMetric,
  OrderMetricKey,
  SalesPeriod,
} from "@/types";

const ORDER_ICONS: Record<
  OrderMetricKey,
  React.ComponentType<{ className?: string }>
> = {
  total: ShoppingBag,
  pending: Clock,
  confirmed: CheckCircle2,
  shipped: Truck,
  delivered: PackageCheck,
  cancelled: XCircle,
  returned: RotateCcw,
};

const TONE_STYLES: Record<
  MetricTone,
  { iconBg: string; topBar: string; glow: string; shadow: string }
> = {
  slate: {
    iconBg: "from-slate-600 to-slate-900",
    topBar: "from-slate-400 via-slate-600 to-slate-900",
    glow: "from-slate-300 to-slate-500",
    shadow: "shadow-slate-900/25",
  },
  amber: {
    iconBg: "from-amber-400 to-orange-500",
    topBar: "from-amber-300 via-amber-400 to-orange-500",
    glow: "from-amber-300 to-orange-400",
    shadow: "shadow-amber-500/30",
  },
  blue: {
    iconBg: "from-sky-400 to-blue-600",
    topBar: "from-sky-300 via-blue-400 to-blue-600",
    glow: "from-sky-300 to-blue-400",
    shadow: "shadow-blue-500/30",
  },
  indigo: {
    iconBg: "from-indigo-500 to-violet-600",
    topBar: "from-indigo-400 via-violet-500 to-violet-600",
    glow: "from-indigo-300 to-violet-400",
    shadow: "shadow-indigo-500/30",
  },
  emerald: {
    iconBg: "from-emerald-400 to-teal-600",
    topBar: "from-emerald-300 via-emerald-400 to-teal-600",
    glow: "from-emerald-300 to-teal-400",
    shadow: "shadow-emerald-500/30",
  },
  rose: {
    iconBg: "from-rose-400 to-pink-600",
    topBar: "from-rose-300 via-rose-400 to-pink-600",
    glow: "from-rose-300 to-pink-400",
    shadow: "shadow-rose-500/30",
  },
  orange: {
    iconBg: "from-orange-400 to-red-500",
    topBar: "from-orange-300 via-orange-400 to-red-500",
    glow: "from-orange-300 to-red-400",
    shadow: "shadow-orange-500/30",
  },
};

const RATIO_BAR_STYLES: Record<
  DeliveryRatioMetric["tone"],
  { bar: string; dot: string }
> = {
  emerald: { bar: "from-emerald-400 to-teal-500", dot: "bg-emerald-500" },
  rose: { bar: "from-rose-400 to-pink-500", dot: "bg-rose-500" },
  amber: { bar: "from-amber-400 to-orange-500", dot: "bg-amber-500" },
};

const DELIVERY_PIE_COLORS = ["#10b981", "#f43f5e", "#f59e0b"];

function formatCount(value: number | null): string {
  return value === null ? "—" : value.toLocaleString("en-US");
}

function formatMoney(value: number | null, symbol: string): string {
  if (value === null) {
    return "—";
  }

  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

function SourceBadge({ source }: { source: MetricSource }) {
  const isWoo = source === "woo";

  return (
    <span
      title={isWoo ? "WooCommerce" : "SteadFast"}
      className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
        isWoo
          ? "border-indigo-200 bg-indigo-50 text-indigo-600"
          : "border-teal-200 bg-teal-50 text-teal-700"
      }`}
    >
      {isWoo ? "WOO" : "SF"}
    </span>
  );
}

function SectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-4 w-1 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500 shadow-sm shadow-indigo-500/40" />
      <h2
        id={id}
        className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500"
      >
        {title}
      </h2>
    </div>
  );
}

function IntegrationBadge({
  label,
  configured,
}: {
  label: string;
  configured: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
        configured
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-50 text-slate-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          configured ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {label}
    </span>
  );
}

function StatusBanner({
  data,
  isRefreshing,
  onRefresh,
}: {
  data: DashboardData;
  isRefreshing: boolean;
  onRefresh: () => void;
}) {
  const configured = data.integrations.woocommerce.configured;
  const tone = !configured ? "amber" : data.hasErrors ? "rose" : "emerald";
  const Icon = !configured ? WifiOff : data.hasErrors ? AlertTriangle : Wifi;

  const title = !configured
    ? "WooCommerce is not configured"
    : data.hasErrors
      ? "Some live data could not be loaded"
      : "Live store data";
  const badge = !configured
    ? "Setup required"
    : data.hasErrors
      ? "Partial data"
      : "Live";

  const bannerClass = {
    amber:
      "border-amber-200/70 bg-gradient-to-r from-amber-50/80 via-white to-white",
    rose: "border-rose-200/70 bg-gradient-to-r from-rose-50/80 via-white to-white",
    emerald:
      "border-emerald-200/60 bg-gradient-to-r from-emerald-50/70 via-white to-white",
  }[tone];
  const iconClass = {
    amber: "bg-amber-100 text-amber-600 ring-amber-200/70",
    rose: "bg-rose-100 text-rose-600 ring-rose-200/70",
    emerald: "bg-emerald-100 text-emerald-600 ring-emerald-200/70",
  }[tone];
  const badgeClass = {
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    rose: "border-rose-200 bg-rose-50 text-rose-700",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  }[tone];

  return (
    <div
      className={`animate-fade-in-up relative overflow-hidden rounded-2xl border p-4 shadow-sm sm:p-5 ${bannerClass}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${iconClass}`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold tracking-tight text-slate-900">
                {title}
              </p>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeClass}`}
              >
                {badge}
              </span>
            </div>

            {!configured ? (
              <p className="mt-1 text-[11px] text-amber-700">
                Missing:{" "}
                <span className="font-mono text-[10px]">
                  {data.integrations.woocommerce.missing.join(", ")}
                </span>
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500">
                {data.hasErrors
                  ? "Review the sources & data notes below."
                  : "Metrics are calculated server-side from your store."}
                <span className="mx-1.5 text-slate-300">·</span>
                Updated {data.updatedAt}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <IntegrationBadge
                label="WOO API"
                configured={data.integrations.woocommerce.configured}
              />
              <IntegrationBadge
                label="SF data"
                configured={data.integrations.steadfast.configured}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="group flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 shadow-sm transition-all duration-200 hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          aria-label="Refresh dashboard data"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${
              isRefreshing
                ? "animate-spin"
                : "transition-transform duration-300 group-hover:rotate-45"
            }`}
          />
          {isRefreshing ? "Refreshing" : "Refresh"}
        </button>
      </div>

      {data.warnings.length + data.notes.length > 0 && (
        <details className="group mt-3 rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold text-slate-600">
            <span>
              Sources &amp; data notes ({data.warnings.length + data.notes.length})
            </span>
            <span
              aria-hidden="true"
              className="text-[10px] text-slate-400 transition-transform duration-200 group-open:rotate-180"
            >
              ▼
            </span>
          </summary>
          <ul className="mt-2 space-y-1.5 border-t border-slate-200/60 pt-2 text-[11px] leading-relaxed text-slate-500">
            {data.warnings.map((warning, index) => (
              <li key={`warning-${index}`} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-400" />
                {warning}
              </li>
            ))}
            {data.notes.map((note, index) => (
              <li key={`note-${index}`} className="flex gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                {note}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function OrderOverview({ orderOverview }: { orderOverview: OrderMetric[] }) {
  return (
    <section aria-labelledby="order-overview-heading" className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <SectionHeading id="order-overview-heading" title="Order Overview" />
        <span className="text-right text-[10px] font-medium text-slate-400">
          WOO · SF (90d) · — = unavailable
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {orderOverview.map((stat, index) => {
          const style = TONE_STYLES[stat.tone];
          const Icon = ORDER_ICONS[stat.key];
          const available = stat.value !== null;

          return (
            <div
              key={stat.key}
              title={stat.note}
              style={{ animationDelay: `${index * 50}ms` }}
              className="animate-fade-in-up group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200/80 hover:shadow-[0_24px_44px_-24px_rgba(79,70,229,0.45)]"
            >
              <div
                className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${style.topBar} opacity-80 transition-opacity duration-300 group-hover:opacity-100`}
              />
              <div
                className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${style.glow} opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-70`}
              />

              <div className="relative flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${style.iconBg} text-white shadow-lg ${style.shadow} ring-1 ring-white/20 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <SourceBadge source={stat.source} />
                  {available ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  ) : (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-amber-600">
                      N/A
                    </span>
                  )}
                </div>
              </div>

              <p
                className={`relative mt-3.5 text-[26px] font-extrabold leading-none tracking-tight tabular-nums ${
                  available ? "text-slate-900" : "text-slate-300"
                }`}
              >
                {formatCount(stat.value)}
              </p>
              <p className="relative mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function FinancialOverview({
  items,
  currencySymbol,
}: {
  items: FinancialMetric[];
  currencySymbol: string;
}) {
  return (
    <section aria-labelledby="financial-overview-heading" className="space-y-3">
      <div className="flex items-center gap-2">
        <SectionHeading
          id="financial-overview-heading"
          title="Financial Overview"
        />
        <SourceBadge source="woo" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item, index) => {
          const isRevenue = item.label === "Revenue";

          return (
            <div
              key={item.label}
              title={item.note}
              style={{ animationDelay: `${index * 80}ms` }}
              className={`animate-fade-in-up group relative overflow-hidden rounded-3xl p-6 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                isRevenue
                  ? "bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 shadow-emerald-500/25"
                  : "bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-700 shadow-indigo-500/25"
              }`}
            >
              <div className="dash-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
              <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/15 blur-3xl transition-transform duration-700 group-hover:scale-125" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-black/20 blur-3xl" />
              <span className="shine-sweep" aria-hidden="true" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
                      {isRevenue ? (
                        <Wallet className="h-3.5 w-3.5" />
                      ) : (
                        <TrendingUp className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
                      {item.label}
                    </p>
                    {item.partial && (
                      <span className="rounded-full border border-white/25 bg-white/15 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white/85">
                        Partial
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-4 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[34px] ${
                      item.amount === null ? "text-white/45" : ""
                    }`}
                  >
                    {formatMoney(item.amount, currencySymbol)}
                  </p>
                  <p className="mt-2 text-[11px] text-white/70">
                    {item.subtitle}
                  </p>
                  <p className="mt-1 text-[10px] leading-relaxed text-white/55">
                    {item.note}
                  </p>
                </div>
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
                  {isRevenue ? (
                    <Wallet className="h-6 w-6 text-white" />
                  ) : (
                    <TrendingUp className="h-6 w-6 text-white" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function SalesAnalytics({ data }: { data: DashboardData }) {
  const [period, setPeriod] = useState<SalesPeriod>("daily");
  const activeSales = data.sales[period];

  return (
    <div className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-2">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Sales Analytics
            </h3>
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Daily, Weekly, and Monthly sales performance in {data.currencySymbol}
          </p>
        </div>
        <Tabs
          selectedKey={period}
          onSelectionChange={(key) => setPeriod(key as SalesPeriod)}
          variant="secondary"
        >
          <Tabs.ListContainer>
            <Tabs.List
              aria-label="Sales Period"
              className="rounded-xl bg-slate-100/80 p-1 ring-1 ring-slate-200/60"
            >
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
        {data.salesAvailable ? (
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
                      ? `${data.currencySymbol}${(value / 100000).toFixed(1)}L`
                      : `${data.currencySymbol}${Math.round(value / 1000)}k`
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
                      <div className="rounded-xl border border-white/10 bg-slate-950/95 px-3.5 py-2.5 shadow-xl backdrop-blur">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {String(label ?? "")}
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-white">
                          {formatMoney(
                            Number(payload[0]?.value ?? 0),
                            data.currencySymbol,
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
                  animationDuration={800}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-72 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 text-center">
            <BarChart3 className="h-8 w-8 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">
              Sales data unavailable
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-slate-500">
              {data.salesNote}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function DeliveryAnalytics({
  delivery,
  note,
}: {
  delivery: DeliveryRatioMetric[];
  note: string;
}) {
  const available = delivery.filter((item) => item.percentage !== null);
  const allAvailable = available.length === delivery.length;
  const success = delivery[0]?.percentage ?? 0;

  return (
    <div className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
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
              SteadFast statuses · last 90 days
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600 ring-1 ring-emerald-100">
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
                  animationDuration={750}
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
                      <div className="rounded-lg border border-white/10 bg-slate-950/95 px-3 py-2 shadow-xl backdrop-blur">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {String(payload[0]?.name ?? "")}
                        </p>
                        <p className="text-sm font-bold text-white">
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
          <div className="flex h-44 items-center justify-center">
            <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border-[10px] border-slate-100 bg-white">
              <span className="text-2xl font-extrabold text-slate-300">—</span>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {available.length === 0 ? "No data" : "Partial"}
              </span>
            </div>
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
                title={ratio.note}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-600">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        hasValue ? barStyle.dot : "bg-slate-300"
                      }`}
                    />
                    {ratio.label}
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      hasValue ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {hasValue ? `${ratio.percentage}%` : "—"}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/60">
                  {hasValue && (
                    <div
                      className={`bar-fill h-full rounded-full bg-gradient-to-r ${barStyle.bar}`}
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

function RescheduleReminders({
  reminders,
}: {
  reminders: DashboardData["reminders"];
}) {
  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight text-slate-900">
                Reschedule Reminders
              </h3>
              <SourceBadge source="sf" />
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Upcoming rescheduled parcel deliveries
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          {reminders.countLabel}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50/70 text-[10px] uppercase tracking-[0.12em] text-slate-500">
              <th className="px-5 py-3 font-bold">Rescheduled Parcel</th>
              <th className="px-5 py-3 font-bold">Reschedule Date</th>
              <th className="px-5 py-3 font-bold">Time</th>
              <th className="px-5 py-3 font-bold">Parcel Information</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reminders.items.length > 0 ? (
              reminders.items.map((item) => (
                <tr
                  key={item.id}
                  className="group transition-colors duration-150 hover:bg-indigo-50/40"
                >
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/70 px-2.5 py-1 font-mono text-[11px] font-bold text-indigo-700 transition-colors duration-150 group-hover:border-indigo-200 group-hover:bg-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                      {item.parcelCode}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                      {item.rescheduleDate}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-100">
                      {item.rescheduleTime}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs leading-relaxed text-slate-500">
                    {item.parcelInfo}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-semibold text-slate-600">
                      No reschedule data available
                    </p>
                    <p className="max-w-md text-xs leading-relaxed text-slate-500">
                      {reminders.note}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DashboardView({ data }: { data: DashboardData }) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  const refresh = () => {
    startRefresh(() => router.refresh());
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-7">
      <StatusBanner
        data={data}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
      />

      <OrderOverview orderOverview={data.orderOverview} />

      <FinancialOverview
        items={data.financial}
        currencySymbol={data.currencySymbol}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SalesAnalytics data={data} />
        <DeliveryAnalytics
          delivery={data.delivery}
          note={data.deliveryNote}
        />
      </div>

      <RescheduleReminders reminders={data.reminders} />

      <p className="px-1 text-[10px] leading-relaxed text-slate-400">
        WOO = WooCommerce, SF = SteadFast. A dash (—) means the connected source
        does not provide that metric; it does not mean zero.
      </p>
    </div>
  );
}
