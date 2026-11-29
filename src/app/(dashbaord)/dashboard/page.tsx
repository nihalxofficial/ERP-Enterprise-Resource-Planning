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
import {
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  DeliveryRatio,
  FinancialMetric,
  OrderOverviewStat,
  RescheduleReminder,
  SalesPeriod,
  SalesPoint,
} from "@/types";

const ORDER_OVERVIEW_DATA: OrderOverviewStat[] = [
  { label: "Total Orders", value: 1480, tone: "slate" },
  { label: "Pending Orders", value: 124, tone: "amber" },
  { label: "Confirmed Orders", value: 215, tone: "blue" },
  { label: "Shipped Orders", value: 198, tone: "indigo" },
  { label: "Delivered Orders", value: 842, tone: "emerald" },
  { label: "Cancelled Orders", value: 64, tone: "rose" },
  { label: "Returned Orders", value: 37, tone: "orange" },
];

const FINANCIAL_DATA: FinancialMetric[] = [
  { label: "Revenue", amount: 1845600, subtitle: "Gross order value" },
  { label: "Net Profit", amount: 462300, subtitle: "After COGS & courier fees" },
];

const SALES_ANALYTICS_DATA: Record<SalesPeriod, SalesPoint[]> = {
  daily: [
    { label: "Sat", amount: 42500 },
    { label: "Sun", amount: 51200 },
    { label: "Mon", amount: 48900 },
    { label: "Tue", amount: 61400 },
    { label: "Wed", amount: 57800 },
    { label: "Thu", amount: 68200 },
    { label: "Fri", amount: 73500 },
  ],
  weekly: [
    { label: "Week 1", amount: 342000 },
    { label: "Week 2", amount: 398500 },
    { label: "Week 3", amount: 421000 },
    { label: "Week 4", amount: 468900 },
  ],
  monthly: [
    { label: "Jul", amount: 1280000 },
    { label: "Aug", amount: 1410000 },
    { label: "Sep", amount: 1365000 },
    { label: "Oct", amount: 1590000 },
    { label: "Nov", amount: 1720000 },
    { label: "Dec", amount: 1845600 },
  ],
};

const DELIVERY_ANALYTICS_DATA: DeliveryRatio[] = [
  { label: "Delivery Success Rate", percentage: 89.3, tone: "emerald" },
  { label: "Cancel Ratio", percentage: 6.8, tone: "rose" },
  { label: "Return Ratio", percentage: 3.9, tone: "amber" },
];

const DELIVERY_PIE_COLORS = ["#10b981", "#f43f5e", "#f59e0b"];

const RESCHEDULE_REMINDERS_DATA: RescheduleReminder[] = [
  {
    id: "1",
    parcelCode: "SF-BD-90421",
    rescheduleDate: "2026-11-30",
    rescheduleTime: "10:30 AM",
    parcelInfo: "Dhaka Metro • COD ৳2,450 • Customer requested morning slot",
  },
  {
    id: "2",
    parcelCode: "SF-BD-90438",
    rescheduleDate: "2026-11-30",
    rescheduleTime: "02:00 PM",
    parcelInfo: "Chattogram • COD ৳1,890 • Recipient unavailable on first attempt",
  },
  {
    id: "3",
    parcelCode: "SF-BD-90452",
    rescheduleDate: "2026-12-01",
    rescheduleTime: "11:00 AM",
    parcelInfo: "Sylhet • Paid • Address updated to office location",
  },
  {
    id: "4",
    parcelCode: "SF-BD-90469",
    rescheduleDate: "2026-12-01",
    rescheduleTime: "04:15 PM",
    parcelInfo: "Rajshahi • COD ৳3,120 • Call before delivery",
  },
];

const ORDER_TONE_STYLES: Record<
  OrderOverviewStat["tone"],
  {
    iconBg: string;
    topBar: string;
    glow: string;
    shadow: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  slate: {
    iconBg: "from-slate-600 to-slate-900",
    topBar: "from-slate-400 via-slate-600 to-slate-900",
    glow: "from-slate-300 to-slate-500",
    shadow: "shadow-slate-900/25",
    Icon: ShoppingBag,
  },
  amber: {
    iconBg: "from-amber-400 to-orange-500",
    topBar: "from-amber-300 via-amber-400 to-orange-500",
    glow: "from-amber-300 to-orange-400",
    shadow: "shadow-amber-500/30",
    Icon: Clock,
  },
  blue: {
    iconBg: "from-sky-400 to-blue-600",
    topBar: "from-sky-300 via-blue-400 to-blue-600",
    glow: "from-sky-300 to-blue-400",
    shadow: "shadow-blue-500/30",
    Icon: CheckCircle2,
  },
  indigo: {
    iconBg: "from-indigo-500 to-violet-600",
    topBar: "from-indigo-400 via-violet-500 to-violet-600",
    glow: "from-indigo-300 to-violet-400",
    shadow: "shadow-indigo-500/30",
    Icon: Truck,
  },
  emerald: {
    iconBg: "from-emerald-400 to-teal-600",
    topBar: "from-emerald-300 via-emerald-400 to-teal-600",
    glow: "from-emerald-300 to-teal-400",
    shadow: "shadow-emerald-500/30",
    Icon: PackageCheck,
  },
  rose: {
    iconBg: "from-rose-400 to-pink-600",
    topBar: "from-rose-300 via-rose-400 to-pink-600",
    glow: "from-rose-300 to-pink-400",
    shadow: "shadow-rose-500/30",
    Icon: XCircle,
  },
  orange: {
    iconBg: "from-orange-400 to-red-500",
    topBar: "from-orange-300 via-orange-400 to-red-500",
    glow: "from-orange-300 to-red-400",
    shadow: "shadow-orange-500/30",
    Icon: RotateCcw,
  },
};

const RATIO_BAR_STYLES: Record<
  DeliveryRatio["tone"],
  { bar: string; dot: string }
> = {
  emerald: { bar: "from-emerald-400 to-teal-500", dot: "bg-emerald-500" },
  rose: { bar: "from-rose-400 to-pink-500", dot: "bg-rose-500" },
  amber: { bar: "from-amber-400 to-orange-500", dot: "bg-amber-500" },
};

function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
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

export default function DashboardPage() {
  const [salesPeriod, setSalesPeriod] = useState<SalesPeriod>("daily");
  const activeSales = SALES_ANALYTICS_DATA[salesPeriod];
  const successRatio = DELIVERY_ANALYTICS_DATA[0]?.percentage ?? 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-7">
      {/* A. Order Overview */}
      <section aria-labelledby="order-overview-heading" className="space-y-3">
        <SectionHeading id="order-overview-heading" title="Order Overview" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
          {ORDER_OVERVIEW_DATA.map((stat, idx) => {
            const style = ORDER_TONE_STYLES[stat.tone];
            const Icon = style.Icon;
            return (
              <div
                key={stat.label}
                style={{ animationDelay: `${idx * 50}ms` }}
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
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
                <p className="relative mt-3.5 text-[26px] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums">
                  {stat.value.toLocaleString("en-BD")}
                </p>
                <p className="relative mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* B. Financial Overview */}
      <section aria-labelledby="financial-overview-heading" className="space-y-3">
        <SectionHeading
          id="financial-overview-heading"
          title="Financial Overview"
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FINANCIAL_DATA.map((item, idx) => {
            const isRevenue = item.label === "Revenue";
            return (
              <div
                key={item.label}
                style={{ animationDelay: `${idx * 80}ms` }}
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
                    </div>
                    <p className="mt-4 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[34px]">
                      {formatBdt(item.amount)}
                    </p>
                    <p className="mt-2 text-[11px] text-white/70">
                      {item.subtitle}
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

      {/* C. Sales Analytics & D. Delivery & Order Analytics */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* C. Sales Analytics */}
        <div className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-2">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-sm font-bold tracking-tight text-slate-900">
                Sales Analytics
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Daily, Weekly, and Monthly sales performance in ৳
              </p>
            </div>
            <Tabs
              selectedKey={salesPeriod}
              onSelectionChange={(key) => setSalesPeriod(key as SalesPeriod)}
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
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={activeSales}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="salesFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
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
                    tickFormatter={(val: number) =>
                      val >= 100000
                        ? `৳${(val / 100000).toFixed(1)}L`
                        : `৳${Math.round(val / 1000)}k`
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
                            {formatBdt(Number(payload[0]?.value ?? 0))}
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
          </div>
        </div>

        {/* D. Delivery & Order Analytics */}
        <div className="animate-fade-in-up relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="border-b border-slate-100 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold tracking-tight text-slate-900">
                  Delivery &amp; Order Analytics
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Fulfillment ratios
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600 ring-1 ring-emerald-100">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="space-y-5 p-5 pt-4">
            <div className="relative h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DELIVERY_ANALYTICS_DATA}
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
                    {DELIVERY_ANALYTICS_DATA.map((entry, index) => (
                      <Cell
                        key={entry.label}
                        fill={
                          DELIVERY_PIE_COLORS[
                            index % DELIVERY_PIE_COLORS.length
                          ]
                        }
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
                  {successRatio}%
                </span>
                <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Success
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {DELIVERY_ANALYTICS_DATA.map((ratio, idx) => {
                const barStyle = RATIO_BAR_STYLES[ratio.tone];
                return (
                  <div key={ratio.label} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold text-slate-600">
                        <span
                          className={`h-2 w-2 rounded-full ${barStyle.dot}`}
                        />
                        {ratio.label}
                      </span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {ratio.percentage}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/60">
                      <div
                        className={`bar-fill h-full rounded-full bg-gradient-to-r ${barStyle.bar}`}
                        style={{
                          width: `${ratio.percentage}%`,
                          animationDelay: `${idx * 140}ms`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* E. Reschedule Reminders */}
      <div className="animate-fade-in-up overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight text-slate-900">
                Reschedule Reminders
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Upcoming rescheduled parcel deliveries
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {RESCHEDULE_REMINDERS_DATA.length} Scheduled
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
              {RESCHEDULE_REMINDERS_DATA.map((item) => (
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
