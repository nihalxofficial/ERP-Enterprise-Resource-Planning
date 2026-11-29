import {
  getOrderStatusTotals,
  getRecentOrders,
  getSalesReport,
  type OrderStatusTotal,
  type SalesReport,
  type WooOrder,
  type WooOrderMeta,
} from "@/lib/api/woocommerce";
import {
  getCurrencyDisplay,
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

const COURIER_WINDOW_DAYS = 90;
const COURIER_MAX_PAGES = 5;
const COURIER_MAX_ORDERS = COURIER_MAX_PAGES * 100;

// Each card is explicitly attributed to its platform:
// WOO = WooCommerce order data, SF = SteadFast courier data.
const ORDER_METRICS: Array<
  Pick<OrderMetric, "key" | "label" | "tone" | "source">
> = [
  { key: "total", label: "Total Orders", tone: "slate", source: "woo" },
  { key: "pending", label: "Pending Orders", tone: "amber", source: "woo" },
  { key: "confirmed", label: "Confirmed Orders", tone: "blue", source: "woo" },
  { key: "shipped", label: "Shipped Orders", tone: "indigo", source: "sf" },
  { key: "delivered", label: "Delivered Orders", tone: "emerald", source: "sf" },
  { key: "cancelled", label: "Cancelled Orders", tone: "rose", source: "woo" },
  { key: "returned", label: "Returned Orders", tone: "orange", source: "sf" },
];

const BASE_NOTES = [
  "WOO metrics come from WooCommerce order totals and sales reports; SF metrics come from SteadFast status values cached on WooCommerce orders by the SteadFast plugin.",
  `SF metrics cover the last ${COURIER_WINDOW_DAYS} days and up to ${COURIER_MAX_ORDERS} orders.`,
  "Partial deliveries are not counted as delivered; they remain in shipped/pending.",
  "Returned Orders and Return Ratio need a bulk SteadFast return status, which the documented API does not expose.",
  "Gross Profit uses the COGS plugin's stored order profit; courier fees are included only if configured in that plugin.",
  "Reschedule reminders need a SteadFast reschedule data source; none is documented.",
  'Confirmed Orders is mapped to WOO "processing" orders.',
];

interface CourierSummary {
  hasData: boolean;
  booked: number;
  delivered: number;
  cancelled: number;
  tracked: number;
}

interface CogsSummary {
  profit: number;
  revenue: number;
  eligibleRevenue: number;
  coveredOrders: number;
  completeOrders: number;
  eligibleOrders: number;
}

function emptySales(): Record<SalesPeriod, SalesPoint[]> {
  return { daily: [], weekly: [], monthly: [] };
}

function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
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

function metaValue(meta: WooOrderMeta[] | undefined, key: string): unknown {
  return meta?.find((item) => item.key === key)?.value;
}

function metaText(meta: WooOrderMeta[] | undefined, key: string): string {
  const value = metaValue(meta, key);

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number") {
    return String(value);
  }

  return "";
}

function metaNumber(
  meta: WooOrderMeta[] | undefined,
  key: string,
): number | undefined {
  const value = metaValue(meta, key);

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}

// Reads the SteadFast plugin's cached order metadata. No SteadFast API call is needed.
function summarizeCourier(orders: WooOrder[]): CourierSummary {
  let hasData = false;
  let booked = 0;
  let delivered = 0;
  let cancelled = 0;
  let tracked = 0;

  for (const order of orders) {
    const consignment = metaText(order.meta_data, "steadfast_consignment_id");
    const isSent =
      metaText(order.meta_data, "steadfast_is_sent").toLowerCase() === "yes";
    const status = metaText(order.meta_data, "stdf_delivery_status").toLowerCase();

    if (consignment || isSent || status) {
      hasData = true;
    }

    if (!consignment && !isSent) {
      continue;
    }

    booked += 1;

    if (!status) {
      continue;
    }

    tracked += 1;

    if (status === "delivered") {
      delivered += 1;
    }

    if (status === "cancelled") {
      cancelled += 1;
    }
  }

  return { hasData, booked, delivered, cancelled, tracked };
}

// Uses the COGS plugin's stored order profit. WPFactory excludes missing-cost
// items from profit, so their stored value is safe to include. Item-level
// completeness is tracked separately and shown as partial coverage.
function calculateCogs(orders: WooOrder[], startDateKey: string): CogsSummary {
  const eligibleOrders = orders.filter(
    (order) =>
      order.date_created.slice(0, 10) >= startDateKey &&
      ["completed", "processing", "on-hold"].includes(order.status),
  );

  let profitSum = 0;
  let revenue = 0;
  let eligibleRevenue = 0;
  let coveredOrders = 0;
  let completeOrders = 0;

  for (const order of eligibleOrders) {
    const orderTotal = Number(order.total) || 0;
    eligibleRevenue += orderTotal;

    const items = order.line_items ?? [];
    const wpProfit = metaNumber(
      order.meta_data,
      "_alg_wc_cog_order_profit",
    );

    let profit: number | undefined;
    let covered = false;
    let complete = false;

    if (wpProfit !== undefined) {
      profit = wpProfit;
      covered = true;
      complete = items.every((item) => {
        if ((Number(item.quantity) || 0) <= 0) {
          return true;
        }
        return (
          metaNumber(item.meta_data, "_alg_wc_cog_item_cost") !== undefined
        );
      });
    } else {
      // Fallback for the official COGS plugin.
      const officialCost = metaNumber(
        order.meta_data,
        "_wc_cog_order_total_cost",
      );

      if (officialCost !== undefined) {
        complete = items.every((item) => {
          if ((Number(item.quantity) || 0) <= 0) {
            return true;
          }
          return (
            metaNumber(item.meta_data, "_wc_cog_item_total_cost") !==
              undefined ||
            metaNumber(item.meta_data, "_wc_cog_item_cost") !== undefined
          );
        });

        if (complete) {
          profit = orderTotal - officialCost;
          covered = true;
        }
      }
    }

    if (!covered || profit === undefined) {
      continue;
    }

    profitSum += profit;
    revenue += orderTotal;
    coveredOrders += 1;

    if (complete) {
      completeOrders += 1;
    }
  }

  return {
    profit: profitSum,
    revenue,
    eligibleRevenue,
    coveredOrders,
    completeOrders,
    eligibleOrders: eligibleOrders.length,
  };
}

function buildOrderOverview(
  totals: OrderStatusTotal[] | null,
  courier: CourierSummary | null,
): OrderMetric[] {
  const counts = totals
    ? new Map(totals.map((item) => [item.slug, item.total]))
    : null;
  const wooValue = (slug: string) => {
    if (!counts) return null;
    const value = counts.get(slug);
    return value === undefined ? null : value;
  };

  const sfBooked = courier?.hasData ? courier.booked : null;
  const sfDelivered = courier?.hasData ? courier.delivered : 0;
  const sfCancelled = courier?.hasData ? courier.cancelled : 0;
  const shipped =
    sfBooked !== null
      ? Math.max(sfBooked - sfDelivered - sfCancelled, 0)
      : null;
  const delivered = sfBooked !== null ? sfDelivered : null;

  const values: Record<
    OrderMetricKey,
    { value: number | null; note: string }
  > = {
    total: {
      value: totals ? totals.reduce((sum, item) => sum + item.total, 0) : null,
      note: totals
        ? "WOO: all WooCommerce order statuses."
        : "WOO: order totals could not be loaded.",
    },
    pending: {
      value: wooValue("pending"),
      note: "WOO: pending orders.",
    },
    confirmed: {
      value: wooValue("processing"),
      note: 'WOO: mapped to WooCommerce "processing" orders.',
    },
    shipped: {
      value: shipped,
      note: courier?.hasData
        ? `SF: ${courier.booked} consignments booked; delivered and cancelled excluded. Partial deliveries remain in shipped (last ${COURIER_WINDOW_DAYS} days).`
        : "SF: no SteadFast plugin metadata on recent orders.",
    },
    delivered: {
      value: delivered,
      note: courier?.hasData
        ? `SF: ${courier.delivered} of ${courier.booked} booked consignments delivered (last ${COURIER_WINDOW_DAYS} days).`
        : "SF: no SteadFast plugin metadata on recent orders.",
    },
    cancelled: {
      value: wooValue("cancelled"),
      note: "WOO: cancelled orders.",
    },
    returned: {
      value: null,
      note: "SF: bulk return status is not available from the documented SteadFast API.",
    },
  };

  return ORDER_METRICS.map((metric) => ({
    ...metric,
    ...values[metric.key],
  }));
}

function buildFinancial(
  report: SalesReport | null,
  todayKey: string,
  cogs: CogsSummary | null,
): FinancialMetric[] {
  const startKey = addDays(todayKey, -29);
  let revenue: number | null = null;
  let revenueNote = "WOO: sales report could not be loaded.";

  if (report) {
    if (Object.keys(report.totals).length > 0) {
      revenue = Object.entries(report.totals)
        .filter(([date]) => date >= startKey && date <= todayKey)
        .reduce((sum, [, total]) => sum + total.sales, 0);
      revenueNote = `WOO: sales report, ${startKey} to ${todayKey}.`;
    } else if (report.totalOrders === 0) {
      revenue = 0;
      revenueNote = `WOO: sales report, ${startKey} to ${todayKey}.`;
    } else {
      revenueNote = "WOO: sales report did not return daily totals.";
    }
  }

  let grossProfit: number | null = null;
  let profitNote =
    "Profit is unavailable because recent orders could not be loaded.";
  let profitSubtitle = "COGS plugin order profit";
  let partial = false;

  if (cogs) {
    if (cogs.eligibleOrders === 0) {
      profitNote = "No eligible paid orders in the last 30 days.";
    } else if (cogs.coveredOrders === 0) {
      profitNote =
        "No stored COGS profit found. Set product costs and recalculate orders in the COGS plugin.";
    } else {
      grossProfit = cogs.profit;
      partial = cogs.completeOrders < cogs.eligibleOrders;
      const revenueCoverage =
        cogs.eligibleRevenue > 0
          ? Math.round((cogs.revenue / cogs.eligibleRevenue) * 100)
          : 0;

      profitSubtitle = partial
        ? "Partial COGS coverage"
        : "COGS plugin order profit";
      profitNote = partial
        ? `${cogs.coveredOrders} of ${cogs.eligibleOrders} orders have stored profit; ${cogs.completeOrders} have complete item costs (${revenueCoverage}% of eligible order revenue). The COGS plugin excludes missing-cost items from profit.`
        : `All ${cogs.eligibleOrders} eligible orders have complete item costs. Profit comes from the COGS plugin; courier fees are included only if configured there.`;
    }
  }

  return [
    {
      label: "Revenue",
      amount: revenue,
      subtitle: "Gross order value · last 30 days",
      note: revenueNote,
      source: "woo",
    },
    {
      label: "Gross Profit",
      amount: grossProfit,
      subtitle: profitSubtitle,
      note: profitNote,
      source: "woo",
      partial,
    },
  ];
}

function buildSales(report: SalesReport | null, todayKey: string) {
  if (!report) {
    return {
      sales: emptySales(),
      available: false,
      note: "WOO: sales report could not be loaded.",
    };
  }

  if (Object.keys(report.totals).length === 0 && report.totalOrders > 0) {
    return {
      sales: emptySales(),
      available: false,
      note: "WOO: sales report did not return daily totals.",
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

// SF ratios use the same denominator as the SteadFast plugin: total booked
// consignments. Unknown or uncached statuses stay in shipped/pending.
function buildDelivery(
  courier: CourierSummary | null,
): DeliveryRatioMetric[] {
  const booked = courier?.booked ?? 0;
  const delivered = courier?.delivered ?? 0;
  const cancelled = courier?.cancelled ?? 0;

  return [
    {
      label: "Delivery Success Rate",
      percentage: booked > 0 ? roundOne((delivered / booked) * 100) : null,
      tone: "emerald",
      source: "sf",
      note: "SF: delivered ÷ booked consignments.",
    },
    {
      label: "Cancel Ratio",
      percentage: booked > 0 ? roundOne((cancelled / booked) * 100) : null,
      tone: "rose",
      source: "sf",
      note: "SF: cancelled ÷ booked consignments.",
    },
    {
      label: "Return Ratio",
      percentage: null,
      tone: "amber",
      source: "sf",
      note: "SF: bulk return status is not available.",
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
  const notes = [...BASE_NOTES];

  if (!integrations.steadfast.configured) {
    notes.push(
      "SF data is unavailable until the SteadFast plugin metadata is present on WooCommerce orders.",
    );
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
        source: "woo",
      },
      {
        label: "Gross Profit",
        amount: null,
        subtitle: "COGS plugin order profit",
        note: warning,
        source: "woo",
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

  if (!woocommerce.configured) {
    return emptyDashboard(
      generatedAt,
      {
        woocommerce,
        steadfast: { configured: false, missing: [] },
      },
      `WooCommerce is not configured. Missing: ${woocommerce.missing.join(", ")}.`,
    );
  }

  const config = getWooCommerceConfig();
  const todayKey = dateKeyInTimeZone(config.timeZone);
  const reportStartKey = firstDayMonthsAgo(todayKey, 5);
  const courierStartKey = addDays(todayKey, -(COURIER_WINDOW_DAYS - 1));

  const [totalsResult, salesResult, ordersResult] = await Promise.allSettled([
    getOrderStatusTotals(),
    getSalesReport(reportStartKey, todayKey),
    getRecentOrders(courierStartKey, COURIER_MAX_PAGES),
  ]);

  const warnings: string[] = [];
  const totals =
    totalsResult.status === "fulfilled" ? totalsResult.value : null;
  const report =
    salesResult.status === "fulfilled" ? salesResult.value : null;
  const orders =
    ordersResult.status === "fulfilled" ? ordersResult.value : null;

  if (totalsResult.status === "rejected") {
    warnings.push(
      `WOO order totals could not be loaded: ${errorMessage(totalsResult.reason)}`,
    );
  }
  if (salesResult.status === "rejected") {
    warnings.push(
      `WOO sales report could not be loaded: ${errorMessage(salesResult.reason)}`,
    );
  }
  if (ordersResult.status === "rejected") {
    warnings.push(
      `WOO recent orders could not be loaded: ${errorMessage(ordersResult.reason)}`,
    );
  }

  const courier = orders ? summarizeCourier(orders) : null;
  const cogs = orders
    ? calculateCogs(orders, addDays(todayKey, -29))
    : null;
  const sales = buildSales(report, todayKey);
  const delivery = buildDelivery(courier);
  const integrations = {
    woocommerce,
    steadfast: { configured: Boolean(courier?.hasData), missing: [] },
  };

  const deliveryNote = !orders
    ? "SF coverage is unavailable because recent WooCommerce orders could not be loaded."
    : !courier?.hasData
      ? "No SteadFast plugin metadata found on recent WooCommerce orders. Ensure the SteadFast plugin is syncing statuses."
      : courier.booked === 0
        ? `No SteadFast bookings found in the last ${COURIER_WINDOW_DAYS} days.`
        : `${courier.delivered} delivered and ${courier.cancelled} cancelled out of ${courier.booked} booked consignments (last ${COURIER_WINDOW_DAYS} days). ${
            courier.booked > courier.tracked
              ? `${courier.booked - courier.tracked} bookings have no cached status and remain in shipped/pending.`
              : "All booked consignments have a cached status."
          }`;

  const notes = [...BASE_NOTES];

  if (orders && !courier?.hasData) {
    notes.push(
      "No SteadFast plugin metadata was found on recent orders. Install or sync the SteadFast WooCommerce plugin to fill SF metrics.",
    );
  }

  if (courier && courier.booked > courier.tracked) {
    notes.push(
      `${courier.booked - courier.tracked} of ${courier.booked} booked consignments have no cached status; sync them in the SteadFast plugin for full coverage.`,
    );
  }

  if (cogs) {
    if (cogs.eligibleOrders > 0 && cogs.coveredOrders === 0) {
      notes.push(
        "No stored COGS profit found on eligible orders; Gross Profit is unavailable.",
      );
    } else if (cogs.completeOrders < cogs.eligibleOrders) {
      notes.push(
        `Gross Profit covers ${cogs.coveredOrders} of ${cogs.eligibleOrders} eligible orders; ${
          cogs.eligibleOrders - cogs.completeOrders
        } orders have missing item costs. The COGS plugin excludes those items from profit.`,
      );
    }
  }

  return {
    updatedAt: formatUpdatedAt(generatedAt, config.timeZone),
    currencySymbol: config.currencySymbol,
    orderOverview: buildOrderOverview(totals, courier),
    financial: buildFinancial(report, todayKey, cogs),
    sales: sales.sales,
    salesAvailable: sales.available,
    salesNote: sales.note,
    delivery,
    deliveryNote,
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
