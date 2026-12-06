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
  Ban,
  CheckCircle2,
  Download,
  RefreshCw,
  Repeat2,
  RotateCcw,
  ScanLine,
  Send,
  Wallet,
  XCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import FormulaHint from "@/components/ui/FormulaHint";
import StatCard from "@/components/ui/StatCard";
import { formatMoney } from "@/lib/format";
import type { ReportRangeKey, ReportsData } from "@/types";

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
    const rows: Array<Array<string | number>> = [
      ["Commerce ERP Report"],
      ["Range", initialData.rangeLabel],
      ["From", initialData.fromDate],
      ["To", initialData.toDate],
      ["Generated at", initialData.generatedAt],
      ["Currency", initialData.currencySymbol],
      [],
      ["Summary", "Value"],
      ["Total Sales", initialData.totalSales],
      ["Total Orders", initialData.totalOrders],
      ["Delivery Success Rate (%)", initialData.courierStats.successRate],
      ["Cancel Ratio (%)", initialData.courierStats.cancelRate],
      [],
      ["Courier", "Value"],
      ["Total Parcels", initialData.courierStats.total],
      ["Delivered", initialData.courierStats.delivered],
      ["Partial", initialData.courierStats.partial],
      ["Cancelled", initialData.courierStats.cancelled],
      ["Pending", initialData.courierStats.pending],
      ["Return Requests", initialData.courierStats.returnRequestsCount],
      [],
      ["Operations", "Value"],
      ["Exchange Reminders", initialData.operationStats.exchangeCount],
      ["Reschedule Reminders", initialData.operationStats.rescheduleCount],
      ["Resends", initialData.operationStats.resendCount],
      ["Cancel Requests", initialData.operationStats.cancelRequestCount],
      ["Received Parcels", initialData.operationStats.receivedCount],
      ["Return Charges", initialData.operationStats.returnChargeTotal],
      ["Barcode Return Ratio (%)", initialData.operationStats.barcodeReturnRatio],
      [],
      ["Sales by Period", "Sales", "Orders"],
      ...initialData.salesSeries.map((row) => [
        row.label,
        row.sales,
        row.orders,
      ]),
      [],
      ["Employee Performance", "Assigned", "Completed", "Completion %"],
      ...initialData.employeePerformance.map((row) => [
        row.name,
        row.assigned,
        row.completed,
        row.assigned > 0
          ? Math.round((row.completed / row.assigned) * 100)
          : 0,
      ]),
    ];

    const escape = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;
    const csv = rows.map((row) => row.map(escape).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `erp-report-${initialData.fromDate}-to-${initialData.toDate}.csv`;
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
    {
      label: "Exchange + Reschedule",
      value: String(
        initialData.operationStats.exchangeCount +
          initialData.operationStats.rescheduleCount,
      ),
      hint: `${initialData.operationStats.exchangeCount} exchange · ${initialData.operationStats.rescheduleCount} reschedule`,
      formula: "Reminder counts by type in the selected range.",
      Icon: Repeat2,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Resends",
      value: String(initialData.operationStats.resendCount),
      hint: "Logged resend operations",
      formula: "Courier change logs with type resend.",
      Icon: Send,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Cancel Requests",
      value: String(initialData.operationStats.cancelRequestCount),
      hint: "Requested cancels",
      formula: "Cancel requests created in the selected range.",
      Icon: Ban,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Barcode Return Ratio",
      value:
        initialData.operationStats.barcodeReturnRatio !== null
          ? `${initialData.operationStats.barcodeReturnRatio}%`
          : "—",
      hint: `${initialData.operationStats.receivedCount} received · ${formatMoney(initialData.operationStats.returnChargeTotal, initialData.currencySymbol)} charges`,
      formula: "Received scans with a return charge / all received scans × 100.",
      Icon: ScanLine,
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
          Employee Performance
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-2 font-bold">Employee</th>
                <th className="px-3 py-2 text-right font-bold">Assigned</th>
                <th className="px-3 py-2 text-right font-bold">Completed</th>
                <th className="px-3 py-2 text-right font-bold">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialData.employeePerformance.map((employee) => (
                <tr key={employee.name}>
                  <td className="px-3 py-2.5 font-semibold text-slate-800">
                    {employee.name}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-600">
                    {employee.assigned}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-600">
                    {employee.completed}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-emerald-600">
                    {employee.assigned > 0
                      ? `${Math.round((employee.completed / employee.assigned) * 100)}%`
                      : "—"}
                  </td>
                </tr>
              ))}
              {initialData.employeePerformance.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-center text-slate-500">
                    No assignment or task data for this range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
