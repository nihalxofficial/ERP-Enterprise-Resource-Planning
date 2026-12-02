"use client";

import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Clock, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import type { OrderStats as OrderStatsData } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  processing: "#0ea5e9",
  "on-hold": "#94a3b8",
  completed: "#10b981",
  cancelled: "#f43f5e",
  refunded: "#8b5cf6",
  failed: "#ef4444",
};

function formatMoney(value: number, symbol: string): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${Math.abs(rounded).toLocaleString("en-US")}`;
}

function statusLabel(status: string): string {
  return status.replace(/-/g, " ");
}

export default function OrderStats({
  stats,
  currencySymbol,
}: {
  stats: OrderStatsData;
  currencySymbol: string;
}) {
  const pending =
    stats.statusTotals.find((item) => item.slug === "pending")?.total ?? 0;
  const statusTotal = stats.statusTotals.reduce(
    (sum, item) => sum + item.total,
    0,
  );
  const pieData = stats.statusTotals.filter((item) => item.total > 0);

  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders.toLocaleString("en-US"),
      hint: stats.rangeLabel,
      Icon: ShoppingBag,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Revenue",
      value: formatMoney(stats.totalRevenue, currencySymbol),
      hint: stats.rangeLabel,
      Icon: Wallet,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Average Order",
      value: formatMoney(stats.averageOrderValue, currencySymbol),
      hint: "Per order",
      Icon: TrendingUp,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Pending Orders",
      value: pending.toLocaleString("en-US"),
      hint: "Awaiting action",
      Icon: Clock,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, hint, Icon, iconClass }) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconClass}`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </div>
            </div>
            <p className="mt-3.5 text-[22px] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums">
              {value}
            </p>
            <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              {label}
            </p>
            <p className="mt-0.5 truncate text-[9px] text-slate-400">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Order Trend
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Orders and revenue · {stats.rangeLabel}
            </p>
          </div>
          <div className="p-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={stats.trend}
                  margin={{ top: 8, right: 4, left: -14, bottom: 0 }}
                >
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
                    yAxisId="orders"
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <YAxis
                    yAxisId="revenue"
                    orientation="right"
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                    tickFormatter={(value: number) =>
                      value >= 100000
                        ? `${currencySymbol}${(value / 100000).toFixed(1)}L`
                        : `${currencySymbol}${Math.round(value / 1000)}k`
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(148,163,184,0.08)" }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload || payload.length === 0) {
                        return null;
                      }
                      const point = payload[0]?.payload as
                        | { orders: number; revenue: number }
                        | undefined;

                      return (
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            {String(label ?? "")}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-700">
                            Orders: {point?.orders ?? 0}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-900">
                            {formatMoney(point?.revenue ?? 0, currencySymbol)}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    yAxisId="orders"
                    dataKey="orders"
                    name="Orders"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={26}
                  />
                  <Line
                    yAxisId="revenue"
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex items-center justify-center gap-4 text-[9px] font-semibold uppercase tracking-wider text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Orders
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Revenue
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Status Breakdown
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              All-time orders by status
            </p>
          </div>
          <div className="p-5">
            {pieData.length > 0 ? (
              <>
                <div className="relative h-40 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="total"
                        nameKey="name"
                        innerRadius={46}
                        outerRadius={66}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {pieData.map((item) => (
                          <Cell
                            key={item.slug}
                            fill={STATUS_COLORS[item.slug] ?? "#6366f1"}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload || payload.length === 0) {
                            return null;
                          }
                          const item = payload[0]?.payload as
                            | { name: string; total: number }
                            | undefined;

                          return (
                            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                {item?.name ?? ""}
                              </p>
                              <p className="text-sm font-bold text-slate-900">
                                {item?.total ?? 0}
                              </p>
                            </div>
                          );
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                      {statusTotal.toLocaleString("en-US")}
                    </span>
                    <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      Orders
                    </span>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {pieData.map((item) => (
                    <div
                      key={item.slug}
                      className="flex items-center justify-between text-[10px]"
                    >
                      <span className="flex items-center gap-2 font-semibold capitalize text-slate-600">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              STATUS_COLORS[item.slug] ?? "#6366f1",
                          }}
                        />
                        {statusLabel(item.slug)}
                      </span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {item.total.toLocaleString("en-US")}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-56 flex-col items-center justify-center text-center">
                <p className="text-sm font-semibold text-slate-600">
                  No status data
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Order totals are unavailable right now.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
