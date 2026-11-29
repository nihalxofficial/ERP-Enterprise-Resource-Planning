import {
  getOrderStatusTotals,
  getSalesReport,
  type OrderStatusTotal,
  type SalesReport,
} from "@/lib/api/woocommerce";
import {
  getCurrencyDisplay,
  getSteadfastStatus,
  getStoreTimeZone,
  getWooCommerceConfig,
  getWooCommerceStatus,
} from "@/lib/config/env";
import type {
  DashboardData,
  DeliveryRatioMetric,
  FinancialMetric,
  OrderMetric,
  OrderMetricKey,
  SalesPeriod,
  SalesPoint,
} from "@/types";

// "Confirmed" maps to WooCommerce's processing status.
const ORDER_METRICS: Array<
  Pick<OrderMetric, "key" | "label" | "tone">
> = [
  { key: "total", label: "Total Orders", tone: "slate" },
  { key: "pending", label: "Pending Orders", tone: "amber" },
  { key: "confirmed", label: "Confirmed Orders", tone: "blue" },
  { key: "shipped", label: "Shipped Orders", tone: "indigo" },
  { key: "delivered", label: "Delivered Orders", tone: "emerald" },
  { key: "cancelled", label: "Cancelled Orders", tone: "rose" },
  { key: "returned", label: "Returned Orders", tone: "orange" },
];

const ORDER_NOTES: Record<OrderMetricKey, string> = {
  total: "All WooCommerce order statuses.",
  pending: "WooCommerce pending orders.",
  confirmed: "Mapped to WooCommerce processing orders.",
  shipped: "WooCommerce core has no shipped status; requires SteadFast bulk data.",
  delivered: "Requires SteadFast bulk delivery data.",
  cancelled: "WooCommerce cancelled orders.",
  returned: "Requires SteadFast bulk return data.",
};

const LIMITATION_NOTES = [
  "Shipped, Delivered, Returned, and reschedule metrics need a SteadFast bulk data source. The documented SteadFast API only supports per-parcel status lookups.",
  "Net Profit needs product cost (COGS) data, which WooCommerce core does not expose.",
  'Confirmed Orders is mapped to WooCommerce "processing" orders.',
];

function emptySales(): Record<SalesPeriod, SalesPoint[]> {
  return { daily: [], weekly: [], monthly: [] };
}

function dateKeyInTimeZone(timeZone: string, date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function addDays(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function firstDayMonthsAgo(todayKey: string, monthsAgo: number): string {
  const [year, month] = todayKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - monthsAgo, 1))
    .toISOString()
    .slice(0, 10);
}

function shortWeekday(dateKey: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(`${dateKey}T00:00:00.000Z`));
}

function shortMonth(monthKey: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${monthKey}-01T00:00:00.000Z`));
}

function formatUpdatedAt(iso: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toISOString();
  }
}

function buildSalesSeries(
  totals: Record<string, number>,
  todayKey: string,
): Record<SalesPeriod, SalesPoint[]> {
  const amountFor = (date: string) => totals[date] ?? 0;

  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(todayKey, index - 6);
    return { label: shortWeekday(date), amount: amountFor(date) };
  });

  const oldestWeekDate = addDays(todayKey, -27);
  const weekly = Array.from({ length: 4 }, (_, week) => {
    let amount = 0;
    for (let day = 0; day < 7; day += 1) {
      amount += amountFor(addDays(oldestWeekDate, week * 7 + day));
    }
    return { label: `Week ${week + 1}`, amount };
  });

  const [year, month] = todayKey.split("-").map(Number);
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const monthKey = new Date(Date.UTC(year, month - 6 + index, 1))
      .toISOString()
      .slice(0, 7);
    const amount = Object.entries(totals).reduce(
      (sum, [date, sales]) =>
        date.startsWith(`${monthKey}-`) ? sum + sales : sum,
      0,
    );
    return { label: shortMonth(monthKey), amount };
  });

  return { daily, weekly, monthly };
}

function buildOrderOverview(totals: OrderStatusTotal[] | null): OrderMetric[] {
  if (!totals) {
    return ORDER_METRICS.map((metric) => ({
      ...metric,
      value: null,
      note: "WooCommerce order totals could not be loaded.",
    }));
  }

  const counts = new Map(totals.map((item) => [item.slug, item.total]));
  const values: Record<OrderMetricKey, number | null> = {
    total: totals.reduce((sum, item) => sum + item.total, 0),
    pending: counts.get("pending") ?? null,
    confirmed: counts.get("processing") ?? null,
    shipped: null,
    delivered: null,
    cancelled: counts.get("cancelled") ?? null,
    returned: null,
  };

  return ORDER_METRICS.map((metric) => ({
    ...metric,
    value: values[metric.key],
    note: ORDER_NOTES[metric.key],
  }));
}

function buildFinancial(
  report: SalesReport | null,
  todayKey: string,
): FinancialMetric[] {
  let revenue: number | null = null;
  let revenueNote = "WooCommerce sales report could not be loaded.";
  const startKey = addDays(todayKey, -29);

  if (report) {
    if (Object.keys(report.totals).length > 0) {
      revenue = Object.entries(report.totals)
        .filter(([date]) => date >= startKey && date <= todayKey)
        .reduce((sum, [, total]) => sum + total.sales, 0);
      revenueNote = `WooCommerce sales report, ${startKey} to ${todayKey}.`;
    } else if (report.totalOrders === 0) {
      revenue = 0;
      revenueNote = `WooCommerce sales report, ${startKey} to ${todayKey}.`;
    } else {
      revenueNote = "WooCommerce did not return daily sales totals.";
    }
  }

  return [
    {
      label: "Revenue",
      amount: revenue,
      subtitle: "Gross order value · last 30 days",
      note: revenueNote,
    },
    {
      label: "Net Profit",
      amount: null,
      subtitle: "Requires product cost data",
      note: "WooCommerce core does not expose product cost (COGS), so net profit cannot be calculated.",
    },
  ];
}

function buildSales(report: SalesReport | null, todayKey: string) {
  if (!report) {
    return {
      sales: emptySales(),
      available: false,
      note: "WooCommerce sales report could not be loaded.",
    };
  }

  if (Object.keys(report.totals).length === 0 && report.totalOrders > 0) {
    return {
      sales: emptySales(),
      available: false,
      note: "WooCommerce did not return daily sales totals.",
    };
  }

  const totals = Object.fromEntries(
    Object.entries(report.totals).map(([date, total]) => [date, total.sales]),
  );

  return {
    sales: buildSalesSeries(totals, todayKey),
    available: true,
    note: undefined,
  };
}

function buildDelivery(totals: OrderStatusTotal[] | null): DeliveryRatioMetric[] {
  const total =
    totals?.reduce((sum, item) => sum + item.total, 0) ?? null;
  const cancelled =
    totals?.find((item) => item.slug === "cancelled")?.total ?? null;
  const cancelRatio =
    total !== null && cancelled !== null
      ? total > 0
        ? Math.round((cancelled / total) * 1000) / 10
        : 0
      : null;

  return [
    {
      label: "Delivery Success Rate",
      percentage: null,
      tone: "emerald",
      note: "Requires SteadFast bulk delivery data.",
    },
    {
      label: "Cancel Ratio",
      percentage: cancelRatio,
      tone: "rose",
      note:
        total === null
          ? "WooCommerce order totals are unavailable."
          : "WooCommerce cancelled orders ÷ total orders.",
    },
    {
      label: "Return Ratio",
      percentage: null,
      tone: "amber",
      note: "Requires SteadFast bulk return data.",
    },
  ];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error.";
}

function emptyDashboard(
  generatedAt: string,
  integrations: DashboardData["integrations"],
  warning: string,
): DashboardData {
  const { currencySymbol } = getCurrencyDisplay();
  const notes = [...LIMITATION_NOTES];

  if (!integrations.steadfast.configured) {
    notes.push("SteadFast is not configured; courier metrics are unavailable.");
  }

  return {
    updatedAt: formatUpdatedAt(generatedAt, getStoreTimeZone()),
    currencySymbol,
    orderOverview: ORDER_METRICS.map((metric) => ({
      ...metric,
      value: null,
      note: warning,
    })),
    financial: [
      {
        label: "Revenue",
        amount: null,
        subtitle: "Gross order value · last 30 days",
        note: warning,
      },
      {
        label: "Net Profit",
        amount: null,
        subtitle: "Requires product cost data",
        note: "WooCommerce core does not expose product cost (COGS).",
      },
    ],
    sales: emptySales(),
    salesAvailable: false,
    salesNote: warning,
    delivery: buildDelivery(null),
    deliveryNote: warning,
    reminders: {
      supported: false,
      items: [],
      note: "No reschedule data is available.",
      countLabel: "Unavailable",
    },
    warnings: [warning],
    notes,
    hasErrors: true,
    integrations,
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  const generatedAt = new Date().toISOString();
  const woocommerce = getWooCommerceStatus();
  const steadfast = getSteadfastStatus();
  const integrations = { woocommerce, steadfast };

  if (!woocommerce.configured) {
    return emptyDashboard(
      generatedAt,
      integrations,
      `WooCommerce is not configured. Missing: ${woocommerce.missing.join(", ")}.`,
    );
  }

  const config = getWooCommerceConfig();
  const todayKey = dateKeyInTimeZone(config.timeZone);
  const reportStartKey = firstDayMonthsAgo(todayKey, 5);
  const [totalsResult, salesResult] = await Promise.allSettled([
    getOrderStatusTotals(),
    getSalesReport(reportStartKey, todayKey),
  ]);

  const warnings: string[] = [];
  const totals =
    totalsResult.status === "fulfilled" ? totalsResult.value : null;
  const report =
    salesResult.status === "fulfilled" ? salesResult.value : null;

  if (totalsResult.status === "rejected") {
    warnings.push(
      `Order totals could not be loaded: ${errorMessage(totalsResult.reason)}`,
    );
  }
  if (salesResult.status === "rejected") {
    warnings.push(
      `Sales report could not be loaded: ${errorMessage(salesResult.reason)}`,
    );
  }

  const sales = buildSales(report, todayKey);
  const delivery = buildDelivery(totals);
  const availableRatios = delivery.filter(
    (item) => item.percentage !== null,
  ).length;
  const notes = [...LIMITATION_NOTES];

  if (!steadfast.configured) {
    notes.push("SteadFast is not configured; courier metrics are unavailable.");
  }

  return {
    updatedAt: formatUpdatedAt(generatedAt, config.timeZone),
    currencySymbol: config.currencySymbol,
    orderOverview: buildOrderOverview(totals),
    financial: buildFinancial(report, todayKey),
    sales: sales.sales,
    salesAvailable: sales.available,
    salesNote: sales.note,
    delivery,
    deliveryNote: `${availableRatios} of 3 ratios available. Delivery and return ratios require SteadFast bulk data.`,
    reminders: {
      supported: false,
      items: [],
      note: "The documented SteadFast API does not include a reschedule endpoint.",
      countLabel: "Unavailable",
    },
    warnings,
    notes,
    hasErrors: warnings.length > 0,
    integrations,
  };
}
