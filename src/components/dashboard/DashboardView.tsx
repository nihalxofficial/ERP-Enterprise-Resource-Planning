"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Chip } from "@heroui/react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  ArrowUpRight,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import FormulaHint from "@/components/ui/FormulaHint";
import {
  formatCourierStatusLabel,
  formatLastSynced,
} from "@/lib/courier-status";
import type {
  DashboardData,
  FinancialMetric,
  MetricTone,
  OrderMetric,
  OrderMetricKey,
  RecentOrder,
  StockHealth,
  TopCustomer,
  TopProduct,
} from "@/types";
import {
  orderStatusClass,
  formatCount,
  formatMoney,
  RangeSelector,
  SectionHeading,
  SourceBadge,
  StatusBanner,
  statusChipClass,
  TONE_STYLES,
} from "./dashboard-shared";

const ORDER_ICONS: Record<
  OrderMetricKey,
  React.ComponentType<{ className?: string }>
> = {
  total: ShoppingBag,
  pending: Clock,
  confirmed: CheckCircle2,
  cancelled: XCircle,
};

const SF_METRIC_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  "Booked Today": Clock,
  Booked: ShoppingBag,
  Delivered: PackageCheck,
  "Partial Delivery": RotateCcw,
  Cancelled: XCircle,
  "Current Balance": Wallet,
  "In Transit": Truck,
  "Active Returns": RotateCcw,
  "Net Profit": TrendingUp,
  Receivable: Wallet,
};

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
              style={{ animationDelay: `${index * 50}ms` }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 p-4 soft-card soft-card-hover"
            >

              <div className="relative flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${style.iconBg}`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <SourceBadge source={stat.source} />
                  {available ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300" />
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
              <div className="relative mt-1.5 flex items-center gap-1">
                <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {stat.label}
                </p>
                <FormulaHint label={stat.label} formula={stat.note} />
              </div>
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
              style={{
                animationDelay: `${(orderOverview.length + index) * 50}ms`,
              }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 p-4 soft-card soft-card-hover"
            >

              <div className="relative flex items-start justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${style.iconBg}`}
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
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300" />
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
              <div className="relative mt-1.5 flex items-center gap-1">
                <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  {item.label}
                </p>
                <FormulaHint label={item.label} formula={item.note} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function TopProducts({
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
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Top Products
            </h3>
            <FormulaHint
              label="Top Products"
              formula="Top-selling products by quantity from scanned WooCommerce orders."
            />
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">{note}</p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <ShoppingBag className="h-4 w-4" />
        </div>
      </div>

      {products.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {products.map((product, index) => (
            <div
              key={product.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 hover:bg-slate-50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-[10px] font-bold text-indigo-600">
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
                    className="h-full rounded-full bg-indigo-500"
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
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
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
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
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
                  className="hover:bg-slate-50"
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
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Stock Health
            </h3>
            <FormulaHint
              label="Stock Health"
              formula="In-stock, low-stock, and out-of-stock counts across WooCommerce catalog."
            />
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Current catalog
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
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
                      <div className="rounded-xl border border-slate-200/80 bg-white/95 px-3 py-2 soft-card">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {String(payload[0]?.name ?? "")}
                        </p>
                        <p className="text-sm font-bold text-slate-900">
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

export function TopCustomers({
  customers,
  currencySymbol,
  rangeLabel,
}: {
  customers: TopCustomer[];
  currencySymbol: string;
  rangeLabel: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Top Customers
            </h3>
            <FormulaHint
              label="Top Customers"
              formula="Top customers by spend from WooCommerce orders in the selected range."
            />
            <SourceBadge source="woo" />
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">{rangeLabel}</p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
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
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[9px] font-bold text-indigo-600">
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
      </div>
    </section>
  );
}

export default function DashboardView({ data: initialData }: { data: DashboardData }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const data = initialData;
  const rangeKey = data.steadfastRange.key;

  const updateRanges = (sfRange: string, wooRange: string) => {
    const params = new URLSearchParams({
      sf_range: sfRange,
      woo_range: wooRange,
    });
    startTransition(() => {
      router.push(`/dashboard?${params.toString()}`);
    });
  };

  const handleDateRangeChange = (key: string) => {
    if (key === data.steadfastRange.key) return;
    updateRanges(key, data.wooRange.key);
  };

  const handleWooRangeChange = (key: string) => {
    if (key === data.wooRange.key) return;
    updateRanges(data.steadfastRange.key, key);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-7">
      <StatusBanner
        data={data}
        isRefreshing={isPending}
        onRefresh={() => startTransition(() => router.refresh())}
      />

      <StoreOverview
        orderOverview={data.orderOverview}
        financial={data.financial.filter((item) => item.source === "woo")}
        currencySymbol={data.currencySymbol}
      />

      <StoreActivity
        data={data}
        onRangeChange={handleWooRangeChange}
        isLoading={isPending}
      />

      {/* Steadfast Overview Section */}
      {data.steadfastAvailable && (
        <section aria-labelledby="steadfast-heading" className="space-y-4">
          {/* Header with Date Filter */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <SectionHeading
                  id="steadfast-heading"
                  title={`SteadFast Overview · ${data.storeName || "Selected store"}`}
                />
                <SourceBadge source="sf" />
              </div>
              <p className="text-[10px] text-slate-500">
                By booking date · {formatLastSynced(data.lastSyncedAt)}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <RangeSelector
                activeKey={rangeKey}
                onChange={handleDateRangeChange}
                disabled={isPending}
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
<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ...data.steadfastMetrics,
              ...data.financial
                .filter((item) => item.source === "sf")
                .map((item) => ({
                  label: item.label,
                  value: item.amount,
                  subtitle: item.subtitle,
                  note: item.note,
                  tone: "indigo" as MetricTone,
                })),
            ].map((metric, index) => {
              const style = TONE_STYLES[metric.tone];
              const available = metric.value !== null;
              const Icon = SF_METRIC_ICONS[metric.label] ?? ShoppingBag;

              return (
                <div
                  key={metric.label}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 p-4 soft-card soft-card-hover"
                >
                  <div className="relative flex items-start justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${style.iconBg}`}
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
                    {available ? metric.value?.toLocaleString() : "N/A"}
                  </p>
                  <div className="relative mt-1.5 flex items-center gap-1">
                    <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      {metric.label}
                    </p>
                    <FormulaHint label={metric.label} formula={metric.note} />
                  </div>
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
            <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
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
                      <tr key={state.state} className="hover:bg-slate-50">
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
              <p className="mt-3 text-[10px] leading-5 text-slate-500">
                Return Requests here are parcels currently in SteadFast&apos;s
                return state. Newly submitted requests can stay Pending; they are
                counted in Active Returns above and listed under Courier →
                Return Requests.
              </p>
            </div>
          )}
          
          {/* Latest Parcels Table */}
          <div className="rounded-2xl border border-slate-200/70 bg-white/90 soft-card overflow-hidden">
            <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Latest Parcels
                  </h3>
                  <SourceBadge source="sf" />
                </div>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {data.steadfastRecentParcels.slice(0, 4).length > 0
                    ? `Newest first · ${data.storeName || "Selected store"} · booking date`
                    : "No parcels booked for this store in this range"}
                </p>
              </div>
              {data.steadfastRecentParcels.slice(0, 4).length > 0 && (
                <Chip size="sm" variant="primary" className="font-semibold">
                  {data.steadfastRecentParcels.slice(0, 4).length} shown
                </Chip>
              )}
            </div>
            
            {data.steadfastRecentParcels.slice(0, 4).length > 0 ? (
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
                    {data.steadfastRecentParcels.slice(0, 4).map((parcel) => (
                      <tr key={`${parcel.consignmentId}-${parcel.invoice}`} className="hover:bg-slate-50">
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
                            {formatCourierStatusLabel(parcel.status)}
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
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-6 soft-card">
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

        </section>
      )}

      {!data.steadfastAvailable && (
        <section aria-labelledby="steadfast-heading" className="space-y-3">
          <div className="flex items-center gap-2">
            <SectionHeading
              id="steadfast-heading"
              title={`SteadFast Overview · ${data.storeName || "Selected store"}`}
            />
            <SourceBadge source="sf" />
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200/80 bg-white/60 soft-inset p-10 text-center">
            <Truck className="h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">
              SteadFast API not configured
            </p>
            <p className="max-w-md text-xs leading-relaxed text-slate-500">
              Add the SteadFast API key and secret in Settings → Stores.
            </p>
          </div>
        </section>
      )}

      

      <section className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Today&apos;s Exchange &amp; Reschedule Reminders
            </h3>
            <FormulaHint
              label="Reminders"
              formula="Scheduled exchange and reschedule follow-ups for today."
            />
          </div>
          <a
            href="/courier/reminders"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Open reminders
            <ChevronRight className="h-3.5 w-3.5" />
          </a>
        </div>
          <div className="mt-3">
            {data.todayReminders.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-[11px] text-slate-500">
                No exchange or reschedule reminders due today.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.todayReminders.map((reminder) => (
                  <div
                    key={reminder.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold capitalize text-slate-900">
                        {reminder.type}
                        {reminder.referenceId
                          ? ` · ${reminder.referenceId}`
                          : ""}
                      </p>
                      {reminder.note && (
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {reminder.note}
                        </p>
                      )}
                    </div>
                    <span className="rounded-md border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                      {new Date(reminder.dueAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
      </section>

    </div>
  );
}
