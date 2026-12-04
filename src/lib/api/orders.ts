import { serverFetch } from "@/lib/core/server";
import type { OrderStatusTotal, SalesReport, WooOrder, WooOrderNote } from "@/types";

const baseUrl = (process.env.ERP_SERVER_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  "",
);

interface Envelope<T> {
  data: T;
}

export async function getOrderStatusTotals(): Promise<OrderStatusTotal[]> {
  const response = await serverFetch<Envelope<OrderStatusTotal[]>>(
    `${baseUrl}/api/woocommerce/order-status-totals`,
  );
  return response.data;
}

export async function getSalesReport(
  dateMin: string,
  dateMax: string,
): Promise<SalesReport> {
  const query = new URLSearchParams({ dateMin, dateMax });
  const response = await serverFetch<Envelope<SalesReport>>(
    `${baseUrl}/api/woocommerce/sales-report?${query.toString()}`,
  );
  return response.data;
}

export async function getRecentOrders(
  afterDate: string,
  maxPages = 5,
): Promise<WooOrder[]> {
  const query = new URLSearchParams({ afterDate, maxPages: String(maxPages) });
  const response = await serverFetch<Envelope<WooOrder[]>>(
    `${baseUrl}/api/woocommerce/recent-orders?${query.toString()}`,
  );
  return response.data;
}

export async function getOrdersPage(options: {
  page?: number;
  perPage?: number;
  status?: string;
  search?: string;
  after?: string;
  before?: string;
  orderby?: string;
  order?: "asc" | "desc";
}): Promise<{
  orders: WooOrder[];
  hasMore: boolean;
  total: number;
  totalPages: number;
}> {
  const query = new URLSearchParams({
    page: String(options.page ?? 1),
    perPage: String(options.perPage ?? 20),
    orderby: options.orderby ?? "date",
    order: options.order ?? "desc",
  });
  if (options.status) query.set("status", options.status);
  if (options.search) query.set("search", options.search);
  if (options.after) query.set("after", options.after);
  if (options.before) query.set("before", options.before);

  const response = await serverFetch<
    Envelope<{
      orders: WooOrder[];
      hasMore: boolean;
      total: number;
      totalPages: number;
    }>
  >(`${baseUrl}/api/woocommerce/orders/page?${query.toString()}`);
  return response.data;
}

export async function getOrderById(id: number): Promise<WooOrder> {
  const response = await serverFetch<Envelope<WooOrder>>(
    `${baseUrl}/api/woocommerce/orders/${id}`,
  );
  return response.data;
}

export async function getOrderNotes(id: number): Promise<WooOrderNote[]> {
  const response = await serverFetch<Envelope<WooOrderNote[]>>(
    `${baseUrl}/api/woocommerce/orders/${id}/notes`,
  );
  return response.data;
}