"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CheckCircle2,
  Download,
  PackageCheck,
  Percent,
  RefreshCw,
  RotateCcw,
  ScanLine,
  ShoppingBag,
  TrendingUp,
  Wallet,
  XCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import FormulaHint from "@/components/ui/FormulaHint";
import { formatLastSynced } from "@/lib/courier-status";
import StatCard from "@/components/ui/StatCard";
import {
  DeliveryAnalytics,
  SalesAnalytics,
} from "@/components/dashboard/DashboardAnalytics";
import {
  TopCustomers,
  TopProducts,
} from "@/components/dashboard/DashboardView";
import { formatMoney } from "@/lib/format";
import type {
  EmployeePerformance,
  ReportRangeKey,
  ReportsData,
} from "@/types";

const RANGE_OPTIONS = [
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "6months", label: "Last 6 months" },
  { value: "1year", label: "Last 12 months" },
  { value: "all", label: "All time" },
];

export default function ReportsView({
  initialData,
  performance = [],
  appName = "ERP",
  siteSlug = "erp",
}: {
  initialData: ReportsData;
  performance?: EmployeePerformance[];
  appName?: string;
  siteSlug?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const load = (range: ReportRangeKey) => {
    startTransition(() => {
      router.push(`/reports?range=${range}`);
    });
  };

  const averageOrder =
    initialData.totalOrders > 0
      ? initialData.totalSales / initialData.totalOrders
      : 0;
  const hasResolvedParcels =
    initialData.courierStats.delivered +
      initialData.courierStats.partial +
      initialData.courierStats.cancelled >
    0;

  const exportCsv = () => {
    const rows: Array<Array<string | number>> = [
      [`${appName} Report`],
      ["Range", initialData.rangeLabel],
      ["From", initialData.fromDate],
      ["To", initialData.toDate],
      ["Generated at", initialData.generatedAt],
      ["Currency", initialData.currencySymbol],
      [],
      ["Summary", "Value"],
      ["Total Sales", initialData.totalSales],
      ["Total Orders", initialData.totalOrders],
      ["Average Order", averageOrder],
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
      ["Received Parcels", initialData.operationStats.receivedCount],
      ["Return Charges", initialData.operationStats.returnChargeTotal],
      ["Barcode Return Ratio (%)", initialData.operationStats.barcodeReturnRatio],
      [],
      ["Top Products", "Quantity", "Revenue"],
      ...initialData.topProducts.map((row) => [
        row.name,
        row.quantity,
        row.revenue,
      ]),
      [],
      ["Top Customers", "Orders", "Spend"],
      ...initialData.topCustomers.map((row) => [
        row.name,
        row.orders,
        row.spend,
      ]),
      [],
      ["Delivery Ratios", "Percentage", "Note"],
      ...initialData.delivery.map((row) => [
        row.label,
        row.percentage ??
          (!hasResolvedParcels && initialData.courierStats.total > 0
            ? 0
            : ""),
        row.note,
      ]),
      [],
      ["Sales Analytics", "Period", "Amount"],
      ...(["daily", "weekly", "monthly"] as const).flatMap((period) =>
        initialData.sales[period].map((point) => [
          point.label,
          period,
          point.amount,
        ]),
      ),
      [],
      ["Sales by Period", "Sales", "Orders"],
      ...initialData.salesSeries.map((row) => [
        row.label,
        row.sales,
        row.orders,
      ]),
      [],
      [
        "Employee Performance",
        "Total",
        "Done",
        "Pending",
        "Customers (done/total)",
        "Completion %",
        "Avg completion (days)",
        "Last assigned",
      ],
      ...performance.map((row) => [
        row.name,
        row.assignmentsTotal,
        row.assignmentsDone,
        row.assignmentsPending,
        `${row.customerAssignmentsDone}/${row.customerAssignmentsTotal}`,
        row.assignmentsTotal > 0 ? row.completionRate : 0,
        row.avgCompletionDays ?? "",
        row.lastAssignedAt
          ? new Date(row.lastAssignedAt).toISOString().slice(0, 10)
          : "",
      ]),
      ...(initialData.warnings.length > 0
        ? [[], ["Warnings"], ...initialData.warnings.map((warning) => [warning])]
        : []),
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
    link.download = `${siteSlug}-report-${initialData.fromDate}-to-${initialData.toDate}.csv`;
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
      label: "Total Orders",
      value: initialData.totalOrders.toLocaleString("en-US"),
      hint: initialData.rangeLabel,
      formula: "WooCommerce orders in the range (sales report).",
      Icon: ShoppingBag,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Average Order",
      value: formatMoney(averageOrder, initialData.currencySymbol),
      hint: "Sales / orders",
      formula: "Total sales ÷ total orders.",
      Icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Delivered",
      value: initialData.courierStats.delivered.toLocaleString("en-US"),
      hint: initialData.storeName || "Selected store",
      formula: "Delivered parcels for the selected store by booking date.",
      Icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Partial Delivery",
      value: initialData.courierStats.partial.toLocaleString("en-US"),
      hint: initialData.storeName || "Selected store",
      formula: "Partial deliveries for the selected store by booking date.",
      Icon: PackageCheck,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Cancelled",
      value: initialData.courierStats.cancelled.toLocaleString("en-US"),
      hint: initialData.storeName || "Selected store",
      formula: "Cancelled parcels for the selected store by booking date.",
      Icon: XCircle,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Delivery Success Rate",
      value: `${initialData.courierStats.successRate}%`,
      hint: `${initialData.courierStats.delivered} delivered`,
      formula: "Delivered ÷ (delivered + partial + cancelled) × 100.",
      Icon: Percent,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancel Ratio",
      value: `${initialData.courierStats.cancelRate}%`,
      hint: `${initialData.courierStats.cancelled} cancelled`,
      formula: "Cancelled ÷ (delivered + partial + cancelled) × 100.",
      Icon: XCircle,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Return Requests",
      value: initialData.courierStats.returnRequestsCount.toLocaleString("en-US"),
      hint: initialData.storeName || "Selected store",
      formula: "Active return requests for the selected store.",
      Icon: RotateCcw,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Received Parcels",
      value: initialData.operationStats.receivedCount.toLocaleString("en-US"),
      hint: `${formatMoney(initialData.operationStats.returnChargeTotal, initialData.currencySymbol)} charges`,
      formula: "Received scans in range; charges sum the Return expenses.",
      Icon: ScanLine,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
  ];

  const operationsData = [
    { name: "Exchange", value: initialData.operationStats.exchangeCount },
    { name: "Reschedule", value: initialData.operationStats.rescheduleCount },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Reports{initialData.storeName ? ` · ${initialData.storeName}` : ""}
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            WooCommerce sales &amp; courier performance by booking date · {initialData.rangeLabel} · {formatLastSynced(initialData.lastSyncedAt)}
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
            <RefreshCw className={isPending ? "animate-spin" : undefined} />
            {isPending ? "Refreshing…" : "Refresh"}
          </Button>
          <Button variant="info" onClick={exportCsv}>
            <Download />
            Export CSV
          </Button>
        </div>
      </div>

      {initialData.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {initialData.warnings.join(" ")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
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
        <SalesAnalytics
          sales={initialData.sales}
          salesAvailable={initialData.salesAvailable}
          salesNote={initialData.salesNote}
          currencySymbol={initialData.currencySymbol}
        />

        <DeliveryAnalytics
          delivery={initialData.delivery}
          note={initialData.deliveryNote}
          rangeLabel={initialData.rangeLabel}
          parcelCounts={{
            total: initialData.courierStats.total,
            pending: initialData.courierStats.pending,
            returnRequests: initialData.courierStats.returnRequestsCount,
          }}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TopProducts
          products={initialData.topProducts}
          note={`${initialData.rangeLabel} · by quantity`}
          currencySymbol={initialData.currencySymbol}
        />
        <TopCustomers
          customers={initialData.topCustomers}
          currencySymbol={initialData.currencySymbol}
          rangeLabel={initialData.rangeLabel}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Operations · {initialData.storeName || "Selected store"}
            </h2>
            <FormulaHint
              label="Operations"
              formula="Selected store: exchange and reschedule counts in the selected range."
            />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={operationsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(99,102,241,0.08)" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]}>
                  {operationsData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={["#6366f1", "#f59e0b"][index % 2]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Returns &amp; COD · {initialData.storeName || "Selected store"}
            </h2>
            <FormulaHint
              label="Returns & COD"
              formula="Selected store: received scans, return charges, barcode return ratio and active return requests."
            />
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2.5">
              <span className="text-slate-600">Received parcels</span>
              <span className="font-bold text-slate-900">
                {initialData.operationStats.receivedCount}
              </span>
            </div>
            <div className="flex justify-between rounded-lg bg-rose-50 px-3 py-2.5">
              <span className="text-rose-700">Return charges</span>
              <span className="font-bold text-rose-800">
                {formatMoney(
                  initialData.operationStats.returnChargeTotal,
                  initialData.currencySymbol,
                )}
              </span>
            </div>
            <div className="flex justify-between rounded-lg bg-amber-50 px-3 py-2.5">
              <span className="text-amber-700">Barcode return ratio</span>
              <span className="font-bold text-amber-800">
                {initialData.operationStats.barcodeReturnRatio}%
              </span>
            </div>
            <div className="flex justify-between rounded-lg bg-indigo-50 px-3 py-2.5">
              <span className="text-indigo-700">Active return requests</span>
              <span className="font-bold text-indigo-800">
                {initialData.courierStats.returnRequestsCount}
              </span>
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
                <th className="px-3 py-2 text-right font-bold">Orders</th>
                <th className="px-3 py-2 text-right font-bold">Customers</th>
                <th className="px-3 py-2 text-right font-bold">Completion</th>
                <th className="px-3 py-2 text-right font-bold">Avg completion</th>
                <th className="px-3 py-2 text-right font-bold">Last assigned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {performance.map((row) => (
                <tr key={row.userId}>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-slate-800">{row.name}</p>
                    <p className="text-[10px] text-slate-400">{row.email}</p>
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-600">
                    {row.assignmentsDone}/{row.assignmentsTotal}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-600">
                    {row.customerAssignmentsDone}/{row.customerAssignmentsTotal}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-slate-900">
                    {row.assignmentsTotal > 0 ? `${row.completionRate}%` : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-600">
                    {row.avgCompletionDays !== null
                      ? `${row.avgCompletionDays.toFixed(1)}d`
                      : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right text-slate-500">
                    {row.lastAssignedAt
                      ? new Date(row.lastAssignedAt).toLocaleDateString()
                      : "—"}
                  </td>
                </tr>
              ))}
              {performance.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                    No assignment data.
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
