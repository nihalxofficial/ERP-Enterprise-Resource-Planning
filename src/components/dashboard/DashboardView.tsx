"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Tabs, Chip } from "@heroui/react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
  Boxes,
  CheckCircle2,
  Clock,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  Wifi,
  WifiOff,
  XCircle,
} from "lucide-react";
import type {
  CourierTrendPoint,
  DashboardData,
  DeliveryRatioMetric,
  FinancialMetric,
  MetricSource,
  MetricTone,
  OrderMetric,
  OrderMetricKey,
  RecentOrder,
  SalesPeriod,
  SteadfastMetric,
  SteadfastPaymentRow,
  StockHealth,
  TopCustomer,
  TopProduct,
} from "@/types";
import type { SteadfastStats } from "@/lib/api/steadfast";
import type {
  SteadfastRangeSnapshot,
  WooRangeSnapshot,
} from "@/lib/dashboard";

const ORDER_ICONS: Record<
  OrderMetricKey,
  React.ComponentType<{ className?: string }>
> = {
  total: ShoppingBag,
  pending: Clock,
  confirmed: CheckCircle2,
  cancelled: XCircle,
};

const RANGE_OPTIONS: Array<{ key: string; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7days", label: "7D" },
  { key: "30days", label: "30D" },
  { key: "6months", label: "6M" },
  { key: "1year", label: "1Y" },
  { key: "all", label: "All" },
];

const SF_METRIC_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  "Booked Today": Clock,
  Booked: ShoppingBag,
  Delivered: PackageCheck,
  "Delivery Success": CheckCircle2,
  "Partial Delivery": RotateCcw,
  Cancelled: XCircle,
  "Current Balance": Wallet,
  "In Transit": Truck,
};

function RangeSelector({
  activeKey,
  onChange,
  disabled = false,
}: {
  activeKey: string;
  onChange: (key: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/70 bg-slate-50 p-1">
      {RANGE_OPTIONS.map((option) => (
        <button
          key={option.key}
          type="button"
          onClick={() => onChange(option.key)}
          disabled={disabled}
          className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 ${
            disabled
              ? "cursor-wait opacity-60"
              : "cursor-pointer hover:text-slate-800"
          } ${
            activeKey === option.key
              ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/70"
              : "text-slate-500"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function statusChipClass(status: string): string {
  if (status.includes("approval")) {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }
  if (status.includes("partial")) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (status.includes("cancel")) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  if (status.includes("delivered")) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  return "border-slate-200 bg-slate-50 text-slate-600";
}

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
  const wooConfigured = data.integrations.woocommerce.configured;
  const sfConfigured = data.integrations.steadfast.configured;
  const missingSources = [
    !wooConfigured ? "WooCommerce" : null,
    !sfConfigured ? "SteadFast API" : null,
  ].filter((value): value is string => Boolean(value));

  const tone = data.hasErrors
    ? "rose"
    : missingSources.length === 2
      ? "amber"
      : missingSources.length === 1
        ? "sky"
        : "emerald";
  const Icon = data.hasErrors
    ? AlertTriangle
    : missingSources.length > 0
      ? WifiOff
      : Wifi;

  const title = data.hasErrors
    ? "Some live data could not be loaded"
    : missingSources.length === 2
      ? "Integrations are not configured"
      : missingSources.length === 1
        ? `${missingSources[0]} is not configured`
        : "Live store data";
  const badge = data.hasErrors
    ? "Partial data"
    : missingSources.length > 0
      ? "Partial setup"
      : "Live";

  const bannerClass = {
    amber:
      "border-amber-200/70 bg-gradient-to-r from-amber-50/80 via-white to-white",
    sky: "border-sky-200/70 bg-gradient-to-r from-sky-50/80 via-white to-white",
    rose: "border-rose-200/70 bg-gradient-to-r from-rose-50/80 via-white to-white",
    emerald:
      "border-emerald-200/60 bg-gradient-to-r from-emerald-50/70 via-white to-white",
  }[tone];
  const iconClass = {
    amber: "bg-amber-100 text-amber-600 ring-amber-200/70",
    sky: "bg-sky-100 text-sky-600 ring-sky-200/70",
    rose: "bg-rose-100 text-rose-600 ring-rose-200/70",
    emerald: "bg-emerald-100 text-emerald-600 ring-emerald-200/70",
  }[tone];
  const badgeClass = {
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    sky: "border-sky-200 bg-sky-50 text-sky-700",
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

            {missingSources.length > 0 ? (
              <p className="mt-1 text-[11px] text-slate-500">
                Missing keys:{" "}
                <span className="font-mono text-[10px]">
                  {[
                    ...(!wooConfigured
                      ? data.integrations.woocommerce.missing
                      : []),
                    ...(!sfConfigured
                      ? data.integrations.steadfast.missing
                      : []),
                  ].join(", ")}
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
                label="SF API"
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

function StoreOverview({
  orderOverview,
  financial,
  currencySymbol,
}: {
  orderOverview: OrderMetric[];
  financial: FinancialMetric[];
  currencySymbol: string;
}) {
  return (
    <section aria-labelledby="store-overview-heading" className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <SectionHeading id="store-overview-heading" title="WooCommerce Overview" />
        <span className="text-right text-[10px] font-medium text-slate-400">
          WOO · counts &amp; revenue all-time
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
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

        {financial.map((item, index) => {
          const isRevenue = item.label === "Revenue";
          const tone: MetricTone = isRevenue ? "emerald" : "indigo";
          const style = TONE_STYLES[tone];
          const Icon = isRevenue ? Wallet : TrendingUp;
          const available = item.amount !== null;

          return (
            <div
              key={item.label}
              title={item.note}
              style={{
                animationDelay: `${(orderOverview.length + index) * 50}ms`,
              }}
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
                  <SourceBadge source={item.source} />
                  {item.partial ? (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-amber-600">
                      Partial
                    </span>
                  ) : available ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  ) : (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-amber-600">
                      N/A
                    </span>
                  )}
                </div>
              </div>

              <p
                className={`relative mt-3.5 text-[22px] font-extrabold leading-none tracking-tight tabular-nums ${
                  available ? "text-slate-900" : "text-slate-300"
                }`}
              >
                {formatMoney(item.amount, currencySymbol)}
              </p>
              <p className="relative mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {item.label}
              </p>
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
  rangeLabel,
}: {
  delivery: DeliveryRatioMetric[];
  note: string;
  rangeLabel: string;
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
              SteadFast outcome share · {rangeLabel}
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



function TopProducts({
  products,
  note,
  currencySymbol,
}: {
  products: TopProduct[];
  note: string;
  currencySymbol: string;
}) {
  const maxQuantity = Math.max(...products.map((product) => product.quantity), 1);

  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Top Products
            </h3>
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">{note}</p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-600 ring-1 ring-indigo-100">
          <ShoppingBag className="h-4 w-4" />
        </div>
      </div>

      {products.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {products.map((product, index) => (
            <div
              key={product.id}
              className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 transition-colors duration-150 hover:bg-indigo-50/30"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-50 to-violet-50 text-[10px] font-bold text-indigo-600 ring-1 ring-indigo-100">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {product.name}
                  </p>
                  <p className="shrink-0 text-[10px] font-semibold text-slate-400">
                    {product.quantity} sold
                  </p>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="bar-fill h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
                    style={{
                      width: `${Math.max(
                        (product.quantity / maxQuantity) * 100,
                        4,
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <span className="text-right text-xs font-bold text-slate-900 tabular-nums">
                {formatMoney(product.revenue, currencySymbol)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-6 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No product sales yet
          </p>
          <p className="mt-1 text-xs text-slate-500">{note}</p>
        </div>
      )}
    </div>
  );
}

function orderStatusClass(status: string): string {
  if (status === "completed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (status === "processing") {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }
  if (status === "pending" || status === "on-hold") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (["cancelled", "refunded", "failed"].includes(status)) {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  return "border-slate-200 bg-slate-50 text-slate-600";
}

function RecentOrders({
  orders,
  currencySymbol,
  rangeLabel,
}: {
  orders: RecentOrder[];
  currencySymbol: string;
  rangeLabel: string;
}) {
  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Recent Orders
            </h3>
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {rangeLabel} · newest first
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 text-indigo-600 ring-1 ring-indigo-100">
          <ShoppingBag className="h-4 w-4" />
        </div>
      </div>

      {orders.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50/70 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th className="px-5 py-3 font-bold">Order</th>
                <th className="px-5 py-3 font-bold">Customer</th>
                <th className="px-5 py-3 font-bold">Status</th>
                <th className="px-5 py-3 text-right font-bold">Total</th>
                <th className="px-5 py-3 font-bold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors duration-150 hover:bg-indigo-50/30"
                >
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs font-semibold text-indigo-700">
                      {order.number}
                    </span>
                  </td>
                  <td className="max-w-[180px] truncate px-5 py-4 text-xs font-medium text-slate-700">
                    {order.customer}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${orderStatusClass(order.status)}`}
                    >
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(order.total, currencySymbol)}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {order.dateLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-6 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No orders in this range
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try a wider WooCommerce range.
          </p>
        </div>
      )}
    </div>
  );
}

function StockHealthCard({ health }: { health: StockHealth }) {
  const inStock = Math.max(
    health.totalProducts - health.lowStock - health.outOfStock,
    0,
  );
  const total = Math.max(
    health.totalProducts,
    inStock + health.lowStock + health.outOfStock,
  );
  const segments = [
    { name: "In stock", value: inStock, color: "#10b981" },
    { name: "Low stock", value: health.lowStock, color: "#f59e0b" },
    { name: "Out of stock", value: health.outOfStock, color: "#f43f5e" },
  ];

  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Stock Health
            </h3>
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Current catalog
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 text-amber-600 ring-1 ring-amber-100">
          <Boxes className="h-4 w-4" />
        </div>
      </div>

      {total > 0 ? (
        <div className="p-5">
          <div className="relative mx-auto h-40 w-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segments}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={4}
                  cornerRadius={6}
                  stroke="none"
                  animationDuration={700}
                >
                  {segments.map((segment) => (
                    <Cell key={segment.name} fill={segment.color} />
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
                          {Number(payload[0]?.value ?? 0)} products
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                {total.toLocaleString("en-US")}
              </span>
              <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Products
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {segments.map((segment) => (
              <div
                key={segment.name}
                className="flex items-center justify-between text-[10px]"
              >
                <span className="flex items-center gap-2 font-semibold text-slate-600">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: segment.color }}
                  />
                  {segment.name}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {segment.value.toLocaleString("en-US")}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
            Up to 500 products. Low stock uses each product&apos;s WooCommerce
            threshold.
          </p>
        </div>
      ) : (
        <div className="px-6 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Boxes className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No products loaded
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add WooCommerce keys or widen the catalog sync.
          </p>
        </div>
      )}
    </div>
  );
}

function TopCustomers({
  customers,
  currencySymbol,
  rangeLabel,
}: {
  customers: TopCustomer[];
  currencySymbol: string;
  rangeLabel: string;
}) {
  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Top Customers
            </h3>
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">{rangeLabel}</p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-50 to-blue-50 text-sky-600 ring-1 ring-sky-100">
          <Users className="h-4 w-4" />
        </div>
      </div>

      {customers.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {customers.map((customer, index) => (
            <div
              key={customer.key}
              className="flex items-center gap-3 px-5 py-3.5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-50 to-indigo-50 text-[9px] font-bold text-indigo-600 ring-1 ring-indigo-100">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {customer.name}
                </p>
                <p className="text-[9px] text-slate-400">
                  {customer.orders} order{customer.orders === 1 ? "" : "s"}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-900 tabular-nums">
                {formatMoney(customer.spend, currencySymbol)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-6 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Users className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No customers in this range
          </p>
        </div>
      )}
    </div>
  );
}

function StoreActivity({
  data,
  onRangeChange,
  isLoading,
}: {
  data: DashboardData;
  onRangeChange: (key: string) => void;
  isLoading: boolean;
}) {
  return (
    <section aria-labelledby="store-activity-heading" className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-2">
          <SectionHeading id="store-activity-heading" title="Store Activity" />
          <SourceBadge source="woo" />
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <RangeSelector
            activeKey={data.wooRange.key}
            onChange={onRangeChange}
            disabled={isLoading}
          />
          <span className="text-[10px] text-slate-400">
            {data.wooRange.label} · orders, products, customers
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentOrders
            orders={data.recentOrders}
            currencySymbol={data.currencySymbol}
            rangeLabel={data.wooRange.label}
          />
        </div>
        <StockHealthCard health={data.stockHealth} />
        <div className="lg:col-span-2">
          <TopProducts
            products={data.topProducts}
            note={data.topProductsNote}
            currencySymbol={data.currencySymbol}
          />
        </div>
        <TopCustomers
          customers={data.topCustomers}
          currencySymbol={data.currencySymbol}
          rangeLabel={data.wooRange.label}
        />
      </div>
    </section>
  );
}

function CourierTrend({ points }: { points: CourierTrendPoint[] }) {
  const hasData = points.some(
    (point) => point.delivered + point.cancelled + point.partial > 0,
  );

  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Courier Outcome Trend
            </h3>
            <SourceBadge source="sf" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Monthly outcomes · last 6 months
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600 ring-1 ring-emerald-100">
          <BarChart3 className="h-4 w-4" />
        </div>
      </div>

      {hasData ? (
        <div className="p-3 pt-5 sm:p-5">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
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
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(148,163,184,0.08)" }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload || payload.length === 0) {
                      return null;
                    }
                    return (
                      <div className="rounded-xl border border-white/10 bg-slate-950/95 px-3.5 py-2.5 shadow-xl backdrop-blur">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {String(label ?? "")}
                        </p>
                        {payload.map((item) => (
                          <p
                            key={String(item.dataKey)}
                            className="mt-0.5 text-[11px] text-white"
                          >
                            {String(item.name)}: {Number(item.value ?? 0)}
                          </p>
                        ))}
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="delivered"
                  name="Delivered"
                  stackId="outcomes"
                  fill="#10b981"
                  maxBarSize={34}
                />
                <Bar
                  dataKey="partial"
                  name="Partial"
                  stackId="outcomes"
                  fill="#f59e0b"
                  maxBarSize={34}
                />
                <Bar
                  dataKey="cancelled"
                  name="Cancelled"
                  stackId="outcomes"
                  fill="#f43f5e"
                  maxBarSize={34}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[9px] font-semibold uppercase tracking-wider text-slate-500">
            {[
              { label: "Delivered", color: "bg-emerald-500" },
              { label: "Partial", color: "bg-amber-500" },
              { label: "Cancelled", color: "bg-rose-500" },
            ].map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${item.color}`} />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-6 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <BarChart3 className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No courier outcomes in the last 6 months
          </p>
        </div>
      )}
    </div>
  );
}

function PaymentsTable({
  payments,
  note,
  currencySymbol,
  balance,
}: {
  payments: SteadfastPaymentRow[];
  note: string;
  currencySymbol: string;
  balance: number | null;
}) {
  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Payouts
            </h3>
            <SourceBadge source="sf" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">{note}</p>
        </div>
        {balance !== null && (
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
            Balance {formatMoney(balance, currencySymbol)}
          </span>
        )}
      </div>

      {payments.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50/70 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th className="px-5 py-3 font-bold">Payout</th>
                <th className="px-5 py-3 font-bold">Method</th>
                <th className="px-5 py-3 text-right font-bold">Parcels</th>
                <th className="px-5 py-3 text-right font-bold">Amount</th>
                <th className="px-5 py-3 font-bold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4 font-mono text-xs text-slate-600">
                    {payment.id}
                  </td>
                  <td className="px-5 py-4 text-xs capitalize text-slate-600">
                    {payment.method}
                  </td>
                  <td className="px-5 py-4 text-right text-xs text-slate-500 tabular-nums">
                    {payment.parcels ?? "—"}
                  </td>
                  <td className="px-5 py-4 text-right text-xs font-bold text-slate-900 tabular-nums">
                    {formatMoney(payment.amount, currencySymbol)}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-500">
                    {payment.dateLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-6 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
            <Wallet className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            No payouts yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Payouts appear here when SteadFast settles them.
          </p>
        </div>
      )}
    </div>
  );
}

function updateSteadfastRangeMetrics(
  metrics: SteadfastMetric[],
  stats: SteadfastStats,
  currencySymbol: string,
  rangeLabel: string,
): SteadfastMetric[] {
  const delivered = stats.delivered.count;
  const partial = stats.partial.count;
  const cancelled = stats.cancelled.count;
  const resolved = delivered + partial + cancelled;
  const success =
    resolved > 0 ? Math.round((delivered / resolved) * 1000) / 10 : null;

  return metrics.map((metric) => {
    switch (metric.label) {
      case "Booked":
        return {
          ...metric,
          value: stats.total.count,
          note: `Parcels booked in ${rangeLabel}.`,
        };
      case "Delivered":
        return {
          ...metric,
          value: delivered,
          subtitle: formatMoney(stats.delivered.cod_amount, currencySymbol),
          note: `Delivered in ${rangeLabel}.`,
        };
      case "Delivery Success":
        return {
          ...metric,
          value: success,
          subtitle: success !== null ? `${success}%` : undefined,
          note: `Delivered share of resolved parcels in ${rangeLabel}.`,
        };
      case "Partial Delivery":
        return {
          ...metric,
          value: partial,
          subtitle: formatMoney(stats.partial.cod_amount, currencySymbol),
          note: `Partial deliveries in ${rangeLabel}.`,
        };
      case "Cancelled":
        return {
          ...metric,
          value: cancelled,
          subtitle: formatMoney(stats.cancelled.cod_amount, currencySymbol),
          note: `Cancelled in ${rangeLabel}.`,
        };
      default:
        return metric;
    }
  });
}

interface SteadfastViewSnapshot {
  range: DashboardData["steadfastRange"];
  metrics: SteadfastMetric[];
  delivery: DeliveryRatioMetric[];
  deliveryNote: string;
  hasData: boolean;
  emptyReason: string | null;
}

type FilterCacheEntry<T> = {
  value: T;
  expires: number;
};

const FILTER_CACHE_MS = 60_000;

export default function DashboardView({ data: initialData }: { data: DashboardData }) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [isRefreshing, startRefresh] = useTransition();
  const [sfFilterLoading, setSfFilterLoading] = useState(false);
  const [wooFilterLoading, setWooFilterLoading] = useState(false);

  // Seed the client cache with the server-rendered range so switching
  // back to the default range is instant.
  const [sfViewCache] = useState(() => {
    const cache = new Map<string, FilterCacheEntry<SteadfastViewSnapshot>>();
    cache.set(initialData.steadfastRange.key, {
      expires: Date.now() + FILTER_CACHE_MS,
      value: {
        range: initialData.steadfastRange,
        metrics: initialData.steadfastMetrics,
        delivery: initialData.delivery,
        deliveryNote: initialData.deliveryNote,
        hasData: initialData.steadfastHasData,
        emptyReason: initialData.steadfastEmptyReason,
      },
    });
    return cache;
  });

  const [wooViewCache] = useState(() => {
    const cache = new Map<string, FilterCacheEntry<WooRangeSnapshot>>();
    cache.set(initialData.wooRange.key, {
      expires: Date.now() + FILTER_CACHE_MS,
      value: {
        range: initialData.wooRange,
        recentOrders: initialData.recentOrders,
        topProducts: initialData.topProducts,
        topProductsNote: initialData.topProductsNote,
        topCustomers: initialData.topCustomers,
      },
    });
    return cache;
  });

  const rangeKey = data.steadfastRange.key;

  const refresh = () => {
    startRefresh(() => router.refresh());
  };

  const applySfView = (view: SteadfastViewSnapshot) => {
    setData((current) => ({
      ...current,
      steadfastRange: view.range,
      steadfastMetrics: view.metrics,
      delivery: view.delivery,
      deliveryNote: view.deliveryNote,
      steadfastHasData: view.hasData,
      steadfastEmptyReason: view.emptyReason,
    }));
  };

  const applyWooView = (view: WooRangeSnapshot) => {
    setData((current) => ({
      ...current,
      wooRange: view.range,
      recentOrders: view.recentOrders,
      topProducts: view.topProducts,
      topProductsNote: view.topProductsNote,
      topCustomers: view.topCustomers,
    }));
  };

  const handleDateRangeChange = async (key: string) => {
    if (key === data.steadfastRange.key) {
      return;
    }

    const cached = sfViewCache.get(key);

    if (cached && cached.expires > Date.now()) {
      applySfView(cached.value);
      window.history.replaceState(
        null,
        "",
        `/dashboard?sf_range=${key}&woo_range=${data.wooRange.key}`,
      );
      return;
    }

    sfViewCache.delete(key);

    if (sfFilterLoading) {
      return;
    }

    setSfFilterLoading(true);

    try {
      const response = await fetch(
        `/api/dashboard/steadfast?range=${encodeURIComponent(key)}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        throw new Error("SteadFast range data could not be loaded.");
      }

      const snapshot = (await response.json()) as SteadfastRangeSnapshot;
      const view: SteadfastViewSnapshot = {
        range: snapshot.range,
        metrics: updateSteadfastRangeMetrics(
          data.steadfastMetrics,
          snapshot.stats,
          data.currencySymbol,
          snapshot.range.label,
        ),
        delivery: snapshot.delivery,
        deliveryNote: snapshot.deliveryNote,
        hasData: snapshot.hasData,
        emptyReason: snapshot.emptyReason,
      };

      sfViewCache.set(key, {
        expires: Date.now() + FILTER_CACHE_MS,
        value: view,
      });
      applySfView(view);
      window.history.replaceState(
        null,
        "",
        `/dashboard?sf_range=${key}&woo_range=${data.wooRange.key}`,
      );
    } catch (error) {
      console.error(error);
    } finally {
      setSfFilterLoading(false);
    }
  };

  const handleWooRangeChange = async (key: string) => {
    if (key === data.wooRange.key) {
      return;
    }

    const cached = wooViewCache.get(key);

    if (cached && cached.expires > Date.now()) {
      applyWooView(cached.value);
      window.history.replaceState(
        null,
        "",
        `/dashboard?sf_range=${data.steadfastRange.key}&woo_range=${key}`,
      );
      return;
    }

    wooViewCache.delete(key);

    if (wooFilterLoading) {
      return;
    }

    setWooFilterLoading(true);

    try {
      const response = await fetch(
        `/api/dashboard/woo?range=${encodeURIComponent(key)}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        throw new Error("WooCommerce range data could not be loaded.");
      }

      const snapshot = (await response.json()) as WooRangeSnapshot;

      wooViewCache.set(key, {
        expires: Date.now() + FILTER_CACHE_MS,
        value: snapshot,
      });
      applyWooView(snapshot);
      window.history.replaceState(
        null,
        "",
        `/dashboard?sf_range=${data.steadfastRange.key}&woo_range=${key}`,
      );
    } catch (error) {
      console.error(error);
    } finally {
      setWooFilterLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-7">
      <StatusBanner
        data={data}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
      />

      <StoreOverview
        orderOverview={data.orderOverview}
        financial={data.financial}
        currencySymbol={data.currencySymbol}
      />

      <StoreActivity
        data={data}
        onRangeChange={handleWooRangeChange}
        isLoading={wooFilterLoading}
      />

      {/* Steadfast Overview Section */}
      {data.steadfastAvailable && (
        <section aria-labelledby="steadfast-heading" className="space-y-4">
          {/* Header with Date Filter */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-2">
              <SectionHeading id="steadfast-heading" title="SteadFast Overview" />
              <SourceBadge source="sf" />
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <RangeSelector
                activeKey={rangeKey}
                onChange={handleDateRangeChange}
                disabled={sfFilterLoading}
              />
              <div className="flex items-center gap-2 sm:justify-end">
                <span className="text-[10px] text-slate-400">
                  {data.steadfastRange.startDate} → {data.steadfastRange.endDate}
                </span>
                <Chip size="sm" variant="primary" className="text-[9px]">
                  {data.steadfastRange.label}
                </Chip>
              </div>
            </div>
          </div>

          {/* Steadfast Metrics Cards */}
<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.steadfastMetrics.map((metric, index) => {
              const style = TONE_STYLES[metric.tone];
              const available = metric.value !== null;
              const Icon = SF_METRIC_ICONS[metric.label] ?? ShoppingBag;

              return (
                <div
                  key={metric.label}
                  title={metric.note}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className="animate-fade-in-up group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-200/80 hover:shadow-[0_24px_44px_-24px_rgba(20,184,166,0.45)]"
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${style.topBar} opacity-80`}
                  />
                  <div className="relative flex items-start justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${style.iconBg} text-white shadow-lg ${style.shadow} ring-1 ring-white/20`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </div>
                    {!available && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold uppercase text-amber-600">
                        N/A
                      </span>
                    )}
                  </div>
                  <p
                    className={`relative mt-3.5 text-[26px] font-extrabold leading-none tracking-tight tabular-nums ${
                      available ? "text-slate-900" : "text-slate-300"
                    }`}
                  >
                    {available ? metric.value?.toLocaleString() : "—"}
                  </p>
                  <p className="relative mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    {metric.label}
                  </p>
                  {metric.subtitle && (
                    <p className="relative mt-0.5 truncate text-[9px] text-slate-400">
                      {metric.subtitle}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

<div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Parcel States Table */}
          {data.steadfastParcelStates.length > 0 && (
            <div className="animate-fade-in-up rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">
                Parcel States Summary
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                      <th className="pb-3 pr-4 font-bold">State</th>
                      <th className="pb-3 pr-4 text-right font-bold">Count</th>
                      <th className="pb-3 text-right font-bold">COD Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {data.steadfastParcelStates.map((state) => (
                      <tr key={state.state} className="transition-colors hover:bg-slate-50/50">
                        <td className="py-3 pr-4 font-medium text-slate-700">
                          {state.label}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums text-slate-900">
                          {state.count.toLocaleString()}
                        </td>
                        <td className="py-3 text-right font-semibold tabular-nums text-slate-900">
                          {data.currencySymbol}{state.codAmount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          
          {/* Latest Parcels Table */}
          <div className="animate-fade-in-up rounded-2xl border border-slate-200/70 bg-white shadow-sm overflow-hidden">
            <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Latest Parcels
                  </h3>
                  <SourceBadge source="sf" />
                </div>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {data.steadfastRecentParcels.length > 0
                    ? "From the four live parcel states · newest first"
                    : "No live parcels in the four states right now"}
                </p>
              </div>
              {data.steadfastRecentParcels.length > 0 && (
                <Chip size="sm" variant="primary" className="font-semibold">
                  {data.steadfastRecentParcels.length} shown
                </Chip>
              )}
            </div>
            
            {data.steadfastRecentParcels.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50/70 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                      <th className="px-5 py-3 font-bold">Recipient</th>
                      <th className="px-5 py-3 font-bold">Consignment</th>
                      <th className="px-5 py-3 font-bold">Invoice</th>
                      <th className="px-5 py-3 text-right font-bold">COD</th>
                      <th className="px-5 py-3 font-bold">Status</th>
                      <th className="px-5 py-3 font-bold">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.steadfastRecentParcels.map((parcel) => (
                      <tr key={`${parcel.consignmentId}-${parcel.invoice}`} className="group transition-colors hover:bg-indigo-50/40">
                        <td className="px-5 py-4">
                          <span className="font-medium text-slate-700">
                            {parcel.recipientName}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-mono text-xs text-slate-600">
                            #{parcel.consignmentId}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-mono text-xs text-slate-500">
                            {parcel.invoice}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span className="font-semibold tabular-nums text-slate-900">
                            {data.currencySymbol}{parcel.codAmount.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${statusChipClass(parcel.status)}`}>
                            {parcel.status.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs text-slate-500">
                            {parcel.createdAtLabel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                  <Truck className="h-8 w-8 text-slate-400" />
                </div>
                <h4 className="mt-4 text-sm font-semibold text-slate-600">No live parcels</h4>
                <p className="mt-1 text-xs text-slate-500">
                  In review, delivery processing, COD processing, and return requests are currently empty.
                </p>
              </div>
            )}
          </div>
          </div>
          
          {/* Empty State / No Data Message */}
          {!data.steadfastHasData && data.steadfastEmptyReason && (
            <div className="animate-fade-in-up rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50/50 to-orange-50/30 p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 ring-1 ring-amber-200/70">
                  <PackageCheck className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-amber-900">
                    No Parcel Data for Selected Date Range
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-amber-700">
                    {data.steadfastEmptyReason}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-amber-700">
                      Range: {data.steadfastRange.startDate} →{" "}
                      {data.steadfastRange.endDate}
                    </span>
                    {data.steadfastBalance !== null &&
                      data.steadfastBalance > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
                          Balance: {data.currencySymbol}
                          {data.steadfastBalance.toLocaleString("en-US")}
                        </span>
                      )}
                  </div>
                  <p className="mt-3 text-[10px] text-amber-600">
                    SteadFast /stats counts parcels booked in the selected range.
                    Delivered parcels leave the live states, so open a wider
                    range or use the SteadFast portal for full history.
                  </p>
                </div>
              </div>
            </div>
          )}

          <CourierTrend points={data.courierTrend} />

          <PaymentsTable
            payments={data.payments}
            note={data.paymentsNote}
            currencySymbol={data.currencySymbol}
            balance={data.steadfastBalance}
          />
        </section>
      )}

      {!data.steadfastAvailable && (
        <section aria-labelledby="steadfast-heading" className="space-y-3">
          <div className="flex items-center gap-2">
            <SectionHeading id="steadfast-heading" title="SteadFast Overview" />
            <SourceBadge source="sf" />
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center">
            <Truck className="h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">
              SteadFast API not configured
            </p>
            <p className="max-w-md text-xs leading-relaxed text-slate-500">
              Add STEADFAST_API_KEY and STEADFAST_SECRET_KEY to .env.local.
            </p>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <SalesAnalytics data={data} />
        <DeliveryAnalytics
          delivery={data.delivery}
          note={data.deliveryNote}
          rangeLabel={data.steadfastRange.label}
        />
      </div>

      <p className="px-1 text-[10px] leading-relaxed text-slate-400">
        WOO = WooCommerce, SF = SteadFast. Zero (0) means no items yet; a dash (—) means the data source is unavailable or not configured.
      </p>
    </div>
  );
}
