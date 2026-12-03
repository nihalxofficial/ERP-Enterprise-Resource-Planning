"use client";

import { useState } from "react";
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
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async (range: ReportRangeKey) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/reports?range=${range}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as ReportsData & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Reports could not be loaded.");
      }

      setData(payload);
      window.history.replaceState(null, "", `/reports?range=${range}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Reports could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    const rows = [
      ["Period", "Sales", "Orders"],
      ...data.salesSeries.map((row) => [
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
    link.download = `erp-sales-report-${data.rangeKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      label: "Total Sales",
      value: formatMoney(data.totalSales, data.currencySymbol),
      hint: `${data.totalOrders} orders · ${data.rangeLabel}`,
      formula: "Sum of WooCommerce sales report totals for the selected range.",
      Icon: Wallet,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Delivery Success Rate",
      value:
        data.courierStats.successRate !== null
          ? `${data.courierStats.successRate}%`
          : "—",
      hint: `${data.courierStats.delivered} delivered`,
      formula: "SteadFast delivered / (delivered + partial + cancelled) × 100.",
      Icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancel Ratio",
      value:
        data.courierStats.cancelRate !== null
          ? `${data.courierStats.cancelRate}%`
          : "—",
      hint: `${data.courierStats.cancelled} cancelled`,
      formula: "SteadFast cancelled / (delivered + partial + cancelled) × 100.",
      Icon: XCircle,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Return Requests",
      value: data.courierStats.returnRequestsCount.toLocaleString("en-US"),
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
            Combined WooCommerce sales &amp; SteadFast delivery performance · {data.rangeLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            hideLabel
            label="Date range"
            value={data.rangeKey}
            options={RANGE_OPTIONS}
            className="w-44"
            onChange={(value) => load(value as ReportRangeKey)}
          />
          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => load(data.rangeKey)}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="primary" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {data.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {data.warnings.join(" ")}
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

          {data.salesSeries.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.salesSeries}>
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
                      formatMoney(Number(value ?? 0), data.currencySymbol),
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
              <span className="font-bold text-slate-900">{data.courierStats.total}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-emerald-50 px-3 py-2.5">
              <span className="text-emerald-700">Delivered</span>
              <span className="font-bold text-emerald-800">{data.courierStats.delivered}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-amber-50 px-3 py-2.5">
              <span className="text-amber-700">Partial</span>
              <span className="font-bold text-amber-800">{data.courierStats.partial}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-rose-50 px-3 py-2.5">
              <span className="text-rose-700">Cancelled</span>
              <span className="font-bold text-rose-800">{data.courierStats.cancelled}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-indigo-50 px-3 py-2.5">
              <span className="text-indigo-700">Pending</span>
              <span className="font-bold text-indigo-800">{data.courierStats.pending}</span>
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
