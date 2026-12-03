"use client";

import { AlertTriangle, RefreshCw, Wifi, WifiOff } from "lucide-react";
import type {
  DashboardData,
  DeliveryRatioMetric,
  MetricSource,
  MetricTone,
} from "@/types";

export const RANGE_OPTIONS: Array<{ key: string; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7days", label: "7D" },
  { key: "30days", label: "30D" },
  { key: "6months", label: "6M" },
  { key: "1year", label: "1Y" },
  { key: "all", label: "All" },
];

export function RangeSelector({
  activeKey,
  onChange,
  disabled = false,
}: {
  activeKey: string;
  onChange: (key: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 soft-inset rounded-xl border border-slate-200/70 bg-slate-50/80 p-1">
      {RANGE_OPTIONS.map((option) => (
        <button
          key={option.key}
          type="button"
          onClick={() => onChange(option.key)}
          disabled={disabled}
          className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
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

export function statusChipClass(status: string): string {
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

export function orderStatusClass(status: string): string {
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

export const TONE_STYLES: Record<MetricTone, { iconBg: string }> = {
  slate: { iconBg: "bg-slate-100 text-slate-700" },
  amber: { iconBg: "bg-amber-50 text-amber-600" },
  blue: { iconBg: "bg-sky-50 text-sky-600" },
  indigo: { iconBg: "bg-indigo-50 text-indigo-600" },
  emerald: { iconBg: "bg-emerald-50 text-emerald-600" },
  rose: { iconBg: "bg-rose-50 text-rose-600" },
  orange: { iconBg: "bg-orange-50 text-orange-600" },
};

export const RATIO_BAR_STYLES: Record<
  DeliveryRatioMetric["tone"],
  { bar: string; dot: string }
> = {
  emerald: { bar: "bg-emerald-500", dot: "bg-emerald-500" },
  rose: { bar: "bg-rose-500", dot: "bg-rose-500" },
  amber: { bar: "bg-amber-500", dot: "bg-amber-500" },
};

export function formatCount(value: number | null): string {
  return value === null ? "â€”" : value.toLocaleString("en-US");
}

export function formatMoney(value: number | null, symbol: string): string {
  if (value === null) {
    return "â€”";
  }

  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

export function SourceBadge({ source }: { source: MetricSource }) {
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

export function SectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-4 w-1 rounded-full bg-indigo-500" />
      <h2
        id={id}
        className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500"
      >
        {title}
      </h2>
    </div>
  );
}

export function IntegrationBadge({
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

export function StatusBanner({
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
    amber: "border-amber-200 bg-white",
    sky: "border-sky-200 bg-white",
    rose: "border-rose-200 bg-white",
    emerald: "border-emerald-200 bg-white",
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
      className={`relative overflow-hidden rounded-2xl border p-4 soft-card sm:p-5 ${bannerClass}`}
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
                  ? "Check the WooCommerce and SteadFast connections."
                  : "Metrics are calculated server-side from your store."}
                <span className="mx-1.5 text-slate-300">Â·</span>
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
          className="soft-card flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          aria-label="Refresh dashboard data"
        >
          <RefreshCw
            className="h-3.5 w-3.5"
          />
          {isRefreshing ? "Refreshing" : "Refresh"}
        </button>
      </div>

    </div>
  );
}
