"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/format";
import type { AccountsMonthRow } from "@/types";

export default function MonthlyRevenueChart({
  data,
  currencySymbol,
}: {
  data: AccountsMonthRow[];
  currencySymbol: string;
}) {
  if (data.length === 0) {
    return (
      <div className="soft-inset flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200/80 bg-white/60 text-sm text-slate-500">
        No revenue in this range.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 6" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#64748b", fontSize: 10, fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
            dy={6}
          />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) =>
              value >= 100000
                ? `${currencySymbol}${(value / 100000).toFixed(1)}L`
                : `${currencySymbol}${Math.round(value / 1000)}k`
            }
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              const value = Number(payload[0]?.value ?? 0);
              return (
                <div className="rounded-xl border border-slate-200/80 bg-white/95 px-3 py-2 soft-card">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {String(label ?? "")}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900">
                    {formatMoney(value, currencySymbol)}
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#revenueFill)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}