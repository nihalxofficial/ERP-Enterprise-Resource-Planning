"use client";

import { courierStatusBadgeClass } from "@/lib/courier-status";
import type {
  DeliveryRatioMetric,
  MetricSource,
  MetricTone,
} from "@/types";

const RANGE_OPTIONS: Array<{ key: string; label: string }> = [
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
  return courierStatusBadgeClass(status);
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
  return value === null ? "N/A" : value.toLocaleString("en-US");
}

export function formatMoney(value: number | null, symbol: string): string {
  if (value === null) {
    return "N/A";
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
