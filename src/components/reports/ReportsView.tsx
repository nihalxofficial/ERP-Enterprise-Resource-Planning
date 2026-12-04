"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Download,
  RefreshCw,
  RotateCcw,
  Wallet,
  XCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import DbNotice from "@/components/ui/DbNotice";
import FilterSelect from "@/components/ui/FilterSelect";
import FormulaHint from "@/components/ui/FormulaHint";
import StatCard from "@/components/ui/StatCard";
import { formatMoney } from "@/lib/format";
import type { ReportRangeKey, ReportsData } from "@/lib/reports";

const RANGE_OPTIONS = [
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "6months", label: "Last 6 months" },
  { value: "1year", label: "Last 12 months" },
];

export default function ReportsView({
  initialData,
}: {
  initialData: ReportsData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const load = (range: ReportRangeKey) => {
    startTransition(() => {
      router.push(`/reports?range=${range}`);
    });
  };

  const exportCsv = () => {
    const rows = [
      ["Period", "Sales", "Orders"],
      ...initialData.salesSeries.map((row) => [
        row.label,
        String(row.sales),
        String(row.orders),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `erp-sales-report-${initialData.rangeKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      label: "Total Sales",
      value: formatMoney(initialData.totalSales, initialData.currencySymbol),
      hint: `${initialData.totalOrders} orders · ${initialData.rangeLabel}`,
      formula: "Sum of WooCommerce sales report totals for the selected range.",
      Icon: Wallet,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Delivery Success Rate",
      value:
        initialData.courierStats.successRate !== null
          ? `${initialData.courierStats.successRate}%`
          : "—",
      hint: `${initialData.courierStats.delivered} delivered`,
      formula: "SteadFast delivered / (delivered + partial + cancelled) × 100.",
      Icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancel Ratio",
      value:
        initialData.courierStats.cancelRate !== null
          ? `${initialData.courierStats.cancelRate}%`
          : "—",
      hint: `${initialData.courierStats.cancelled} cancelled`,
      formula: "SteadFast cancelled / (delivered + partial + cancelled) × 100.",
      Icon: XCircle,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Return Requests",
      value: initialData.courierStats.returnRequestsCount.toLocaleString("en-US"),
      hint: "SteadFast active queue",
      formula: "Active return requests from SteadFast /get_return_requests.",
      Icon: RotateCcw,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Reports
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Combined WooCommerce sales &amp; SteadFast delivery performance · {initialData.rangeLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            hideLabel
            label="Date range"
            value={initialData.rangeKey}
            options={RANGE_OPTIONS}
            className="w-44"
            onChange={(value) => load(value as ReportRangeKey)}
          />
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={() => startTransition(() => router.refresh())}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="primary" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {initialData.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {initialData.warnings.join(" ")}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, hint, formula, Icon, iconClass }) => (
          <StatCard
            key={label}
            label={label}
            value={value}
            hint={hint}
            formula={formula}
            iconClassName={iconClass}
            icon={<Icon className="h-[18px] w-[18px]" />}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">Sales Trend</h2>
            <FormulaHint
              label="Sales Trend"
              formula="WooCommerce sales totals across the selected date range."
            />
          </div>

          {initialData.salesSeries.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={initialData.salesSeries}>
                  <defs>
                    <linearGradient id="reportSalesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value) => [
                      formatMoney(Number(value ?? 0), initialData.currencySymbol),
                      "Sales",
                    ]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      boxShadow:
                        "0 18px 40px -26px rgba(15,23,42,0.35)",
                      fontSize: 11,
                    }}
                    labelStyle={{
                      color: "#64748b",
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fill="url(#reportSalesGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-slate-500">
              No sales data in the selected range.
            </p>
          )}
        </div>

        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Courier Outcomes
            </h2>
            <FormulaHint
              label="Courier Outcomes"
              formula="Parcel counts from SteadFast /stats for the selected date range."
            />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2.5">
              <span className="text-slate-600">Total Booked</span>
              <span className="font-bold text-slate-900">{initialData.courierStats.total}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-emerald-50 px-3 py-2.5">
              <span className="text-emerald-700">Delivered</span>
              <span className="font-bold text-emerald-800">{initialData.courierStats.delivered}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-amber-50 px-3 py-2.5">
              <span className="text-amber-700">Partial</span>
              <span className="font-bold text-amber-800">{initialData.courierStats.partial}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-rose-50 px-3 py-2.5">
              <span className="text-rose-700">Cancelled</span>
              <span className="font-bold text-rose-800">{initialData.courierStats.cancelled}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-indigo-50 px-3 py-2.5">
              <span className="text-indigo-700">Pending</span>
              <span className="font-bold text-indigo-800">{initialData.courierStats.pending}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
        <h2 className="mb-3 text-sm font-bold text-slate-900">
          Employee Performance, Resend/Exchange &amp; Return Ratio Reports
        </h2>
        <DbNotice message="Employee performance, Resend & Exchange counts, Cancel Request reports, and Barcode-Scan Return Ratio require a database (not provided by WooCommerce or SteadFast APIs)." />
      </div>
    </div>
  );
}
