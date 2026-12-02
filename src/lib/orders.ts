import {
  getOrderById,
  getOrderNotes,
  getOrderStatusTotals,
  getOrdersPage,
  getProducts,
  getSalesReport,
} from "@/lib/api/woocommerce";
import { getCurrencyDisplay, getStoreTimeZone } from "@/lib/config/env";
import type {
  DashboardRangeKey,
  OrderDetail,
  OrderLineItemView,
  OrderListItem,
  OrderListFilters,
  OrderListPageData,
  OrderNoteView,
  OrderProductOption,
  OrderSalesPoint,
  OrderStats,
  OrderStatusTotal,
  SalesReport,
  WooOrder,
  WooOrderNote,
} from "@/types";

const PER_PAGE = 20;

const RANGE_LABELS: Record<DashboardRangeKey, string> = {
  today: "Today",
  "7days": "Last 7 days",
  "30days": "Last 30 days",
  "6months": "Last 6 months",
  "1year": "Last 12 months",
  all: "All time",
};

const ORDER_STATUSES = [
  "any",
  "pending",
  "processing",
  "on-hold",
  "completed",
  "cancelled",
  "refunded",
  "failed",
] as const;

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

function resolveOrderRange(key: DashboardRangeKey, todayKey: string) {
  const startDate =
    key === "today"
      ? todayKey
      : key === "7days"
        ? addDays(todayKey, -6)
        : key === "30days"
          ? addDays(todayKey, -29)
          : key === "6months"
            ? firstDayMonthsAgo(todayKey, 5)
            : key === "1year"
              ? addDays(todayKey, -364)
              : "2020-01-01";

  return {
    key,
    startDate,
    endDate: todayKey,
    label: RANGE_LABELS[key],
  };
}

function normalizeRange(value: string | string[] | undefined): DashboardRangeKey {
  const raw = Array.isArray(value) ? value[0] : value;

  if (
    raw === "today" ||
    raw === "7days" ||
    raw === "30days" ||
    raw === "6months" ||
    raw === "1year" ||
    raw === "all"
  ) {
    return raw;
  }

  return "30days";
}

export function normalizeOrderFilters(
  params: Record<string, string | string[] | undefined>,
): OrderListFilters {
  const statusRaw = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  const searchRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const pageRaw = Array.isArray(params.page) ? params.page[0] : params.page;
  const parsedPage = Number(pageRaw);

  return {
    status:
      statusRaw && ORDER_STATUSES.includes(statusRaw as never)
        ? statusRaw
        : "any",
    search: (searchRaw ?? "").trim().slice(0, 100),
    page:
      Number.isFinite(parsedPage) && parsedPage > 0
        ? Math.min(Math.floor(parsedPage), 999)
        : 1,
    range: normalizeRange(params.range),
  };
}

function formatOrderDate(value: string, timeZone: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 10);
  }

  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return value.slice(0, 10);
  }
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

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function customerName(order: WooOrder): string {
  const billing = order.billing;
  const name = [billing?.first_name, billing?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || billing?.email || "Guest";
}

function buildTrend(
  rangeKey: DashboardRangeKey,
  report: SalesReport | null,
  todayKey: string,
): OrderSalesPoint[] {
  const totals = report?.totals ?? {};

  if (rangeKey === "6months" || rangeKey === "1year" || rangeKey === "all") {
    const [year, month] = todayKey.split("-").map(Number);

    return Array.from({ length: 6 }, (_, index) => {
      const monthKey = new Date(Date.UTC(year, month - 6 + index, 1))
        .toISOString()
        .slice(0, 7);
      const entry = Object.entries(totals).reduce(
        (sum, [date, value]) =>
          date.startsWith(`${monthKey}-`)
            ? {
                orders: sum.orders + value.orders,
                revenue: sum.revenue + value.sales,
              }
            : sum,
        { orders: 0, revenue: 0 },
      );

      return {
        label: shortMonth(monthKey),
        orders: entry.orders,
        revenue: entry.revenue,
      };
    });
  }

  return Array.from({ length: 14 }, (_, index) => {
    const date = addDays(todayKey, index - 13);
    const entry = totals[date];

    return {
      label: shortWeekday(date),
      orders: entry?.orders ?? 0,
      revenue: entry?.sales ?? 0,
    };
  });
}

function mapOrderListItem(
  order: WooOrder,
  timeZone: string,
): OrderListItem {
  const billing = order.billing;
  const items = (order.line_items ?? []).reduce(
    (sum, item) => sum + (item.quantity ?? 0),
    0,
  );

  return {
    id: order.id,
    number: order.number ?? String(order.id),
    customer: customerName(order),
    email: billing?.email ?? "",
    phone: billing?.phone ?? "",
    status: order.status,
    total: toNumber(order.total),
    items,
    date: order.date_created,
    dateLabel: formatOrderDate(order.date_created, timeZone),
    paymentMethod: order.payment_method_title ?? order.payment_method ?? "—",
    city: billing?.city ?? "",
  };
}

function mapOrderDetail(
  order: WooOrder,
  notes: WooOrderNote[],
  currencySymbol: string,
  timeZone: string,
): OrderDetail {
  const billing = order.billing ?? {};
  const shipping = order.shipping ?? billing;
  const address = [
    shipping.address_1,
    shipping.address_2,
    shipping.city,
    shipping.state,
    shipping.postcode,
    shipping.country,
  ]
    .filter(Boolean)
    .join(", ");

  const items: OrderLineItemView[] = (order.line_items ?? []).map(
    (item, index) => ({
      id: index,
      name: item.name ?? `Product #${item.product_id}`,
      quantity: item.quantity ?? 0,
      total: toNumber(item.total),
    }),
  );

  const noteItems: OrderNoteView[] = [...notes]
    .sort(
      (a, b) =>
        new Date(b.date_created).getTime() -
        new Date(a.date_created).getTime(),
    )
    .map((note) => ({
      id: note.id,
      note: note.note,
      dateLabel: formatOrderDate(note.date_created, timeZone),
      customerNote: Boolean(note.customer_note),
    }));

  return {
    id: order.id,
    number: order.number ?? String(order.id),
    status: order.status,
    total: toNumber(order.total),
    subtotal: toNumber(order.subtotal),
    shippingTotal: toNumber(order.shipping_total),
    discountTotal: toNumber(order.discount_total),
    currencySymbol,
    dateLabel: formatOrderDate(order.date_created, timeZone),
    customerName: customerName(order),
    firstName: billing.first_name ?? "",
    lastName: billing.last_name ?? "",
    email: billing.email ?? "",
    phone: billing.phone ?? "",
    company: billing.company ?? "",
    address: address || "—",
    address1: shipping.address_1 ?? "",
    city: shipping.city ?? "",
    state: shipping.state ?? "",
    postcode: shipping.postcode ?? "",
    country: shipping.country ?? "",
    paymentMethod:
      order.payment_method_title ?? order.payment_method ?? "—",
    customerNote: order.customer_note ?? "",
    items,
    notes: noteItems,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function getOrdersPageData(
  filters: OrderListFilters,
): Promise<OrderListPageData> {
  const { currencySymbol } = getCurrencyDisplay();
  const timeZone = getStoreTimeZone();
  const todayKey = dateKeyInTimeZone(timeZone);
  const range = resolveOrderRange(filters.range, todayKey);
  const warnings: string[] = [];

  const [reportResult, statusResult, ordersResult] = await Promise.allSettled([
    getSalesReport(range.startDate, range.endDate),
    getOrderStatusTotals(),
    getOrdersPage({
      page: filters.page,
      perPage: PER_PAGE,
      status: filters.status,
      search: filters.search,
      after: `${range.startDate}T00:00:00`,
      before: `${range.endDate}T23:59:59`,
    }),
  ]);

  if (reportResult.status === "rejected") {
    warnings.push(`Woo sales report: ${errorMessage(reportResult.reason)}`);
  }

  if (statusResult.status === "rejected") {
    warnings.push(`Woo order totals: ${errorMessage(statusResult.reason)}`);
  }

  if (ordersResult.status === "rejected") {
    warnings.push(`Woo orders: ${errorMessage(ordersResult.reason)}`);
  }

  const report =
    reportResult.status === "fulfilled" ? reportResult.value : null;
  const statusTotals: OrderStatusTotal[] =
    statusResult.status === "fulfilled" ? statusResult.value : [];
  const orders =
    ordersResult.status === "fulfilled" ? ordersResult.value.orders : [];
  const hasMore =
    ordersResult.status === "fulfilled" ? ordersResult.value.hasMore : false;

  const totalOrders = report?.totalOrders ?? 0;
  const totalRevenue = report?.totalSales ?? 0;

  const stats: OrderStats = {
    totalOrders,
    totalRevenue,
    averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    statusTotals,
    trend: buildTrend(filters.range, report, todayKey),
    rangeLabel: range.label,
    startDate: range.startDate,
    endDate: range.endDate,
    updatedAt: formatUpdatedAt(new Date().toISOString(), timeZone),
  };

  return {
    orders: orders.map((order) => mapOrderListItem(order, timeZone)),
    page: filters.page,
    perPage: PER_PAGE,
    hasMore,
    stats,
    currencySymbol,
    filters,
    warnings,
  };
}

export async function getOrderDetail(id: number): Promise<OrderDetail> {
  const { currencySymbol } = getCurrencyDisplay();
  const timeZone = getStoreTimeZone();
  const [order, notes] = await Promise.all([
    getOrderById(id),
    getOrderNotes(id).catch(() => [] as WooOrderNote[]),
  ]);

  return mapOrderDetail(order, notes, currencySymbol, timeZone);
}

export async function getOrderProducts(): Promise<OrderProductOption[]> {
  const products = await getProducts(1);

  return products
    .map((product) => ({
      id: product.id,
      name: product.name ?? `Product #${product.id}`,
      price: toNumber(product.price),
    }))
    .filter((product) => product.id > 0);
}
