import { Buffer } from "node:buffer";
import { getWooCommerceConfig, type WooCommerceConfig } from "@/lib/config/env";
import { serverFetch } from "@/lib/core/server";
import type {
  OrderCreateInput,
  OrderNoteInput,
  OrderStatusTotal,
  OrderUpdateInput,
  SalesReport,
  WooOrder,
  WooOrderNote,
  WooProduct,
} from "@/types";

interface OrderTotalResponse {
  slug: string;
  name: string;
  total: number | string;
}

interface SalesReportResponse {
  total_sales?: number | string;
  total_orders: number;
  totals: Record<string, { sales: string; orders: number }>;
}

function headers(config: WooCommerceConfig): HeadersInit {
  return {
    Accept: "application/json",
    Authorization: `Basic ${Buffer.from(
      `${config.consumerKey}:${config.consumerSecret}`,
    ).toString("base64")}`,
  };
}

function baseUrl(config: WooCommerceConfig): string {
  return `${config.storeUrl}/wp-json/wc/v3`;
}

// GET /wp-json/wc/v3/reports/orders/totals
export async function getOrderStatusTotals(): Promise<OrderStatusTotal[]> {
  const config = getWooCommerceConfig();
  const data = await serverFetch<OrderTotalResponse[]>(
    `${baseUrl(config)}/reports/orders/totals`,
    { headers: headers(config) },
  );

  return data.map((item) => ({
    slug: item.slug,
    name: item.name,
    total: Number(item.total) || 0,
  }));
}

// GET /wp-json/wc/v3/reports/sales?date_min=...&date_max=...
// The endpoint returns an array with one report object.
function isSalesEnvelope(
  value: unknown,
): value is { sales: SalesReportResponse } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "sales" in value
  );
}

export async function getSalesReport(
  dateMin: string,
  dateMax: string,
): Promise<SalesReport> {
  const config = getWooCommerceConfig();
  const query = new URLSearchParams({ date_min: dateMin, date_max: dateMax });
  const raw = await serverFetch<
    SalesReportResponse[] | SalesReportResponse | { sales: SalesReportResponse }
  >(`${baseUrl(config)}/reports/sales?${query.toString()}`, {
    headers: headers(config),
  });

  let report: SalesReportResponse | undefined;

  if (Array.isArray(raw)) {
    report = raw[0];
  } else if (isSalesEnvelope(raw)) {
    report = raw.sales;
  } else {
    report = raw as SalesReportResponse;
  }

  if (!report) {
    throw new Error("WooCommerce returned an empty sales report.");
  }

  const totals: SalesReport["totals"] = {};

  for (const [date, value] of Object.entries(report.totals ?? {})) {
    const entry = value as { sales?: unknown; orders?: unknown };
    totals[date] = {
      sales: Number(entry.sales) || 0,
      orders: Number(entry.orders) || 0,
    };
  }

  return {
    totalSales: Number(report.total_sales) || 0,
    totalOrders: Number(report.total_orders) || 0,
    totals,
  };
}

// GET /wp-json/wc/v3/orders
// Pages are fetched until a short page is returned, with a hard cap.
// The response includes order meta and line-item meta, which carry the
// SteadFast plugin status and optional COGS fields.
export async function getRecentOrders(
  afterDate: string,
  maxPages = 5,
): Promise<WooOrder[]> {
  const config = getWooCommerceConfig();
  const perPage = 100;
  const orders: WooOrder[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const query = new URLSearchParams({
      after: `${afterDate}T00:00:00`,
      per_page: String(perPage),
      page: String(page),
      status: "any",
      orderby: "date",
      order: "desc",
    });
    const data = await serverFetch<WooOrder[]>(
      `${baseUrl(config)}/orders?${query.toString()}`,
      { headers: headers(config) },
    );

    orders.push(...data);

    if (data.length < perPage) {
      break;
    }
  }

  return orders;
}

// GET /wp-json/wc/v3/products
// Fetches product catalog metadata so product-level COGS can be used as fallback.
export async function getProducts(maxPages = 5): Promise<WooProduct[]> {
  const config = getWooCommerceConfig();
  const perPage = 100;
  const products: WooProduct[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const query = new URLSearchParams({
      per_page: String(perPage),
      page: String(page),
      status: "any",
    });
    const data = await serverFetch<WooProduct[]>(
      `${baseUrl(config)}/products?${query.toString()}`,
      { headers: headers(config) },
    );

    products.push(...data);

    if (data.length < perPage) {
      break;
    }
  }

  return products;
}

function writeHeaders(config: WooCommerceConfig): HeadersInit {
  return { ...headers(config), "Content-Type": "application/json" };
}

function billingPayload(
  input: OrderCreateInput | OrderUpdateInput,
): Record<string, string> {
  const billing: Record<string, string> = {};
  const set = (key: string, value: string | undefined) => {
    if (value !== undefined) {
      billing[key] = value;
    }
  };

  set("first_name", input.firstName);
  set("last_name", input.lastName);
  set("email", input.email);
  set("phone", input.phone);
  set("address_1", input.address);
  set("city", input.city);
  set("state", input.state);
  set("postcode", input.postcode);
  set("country", input.country);

  return billing;
}

// GET /wp-json/wc/v3/orders with status, search, date and page filters.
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
  const config = getWooCommerceConfig();
  const perPage = Math.min(Math.max(options.perPage ?? 20, 1), 50);
  const page = Math.max(options.page ?? 1, 1);
  const query = new URLSearchParams({
    per_page: String(perPage),
    page: String(page),
    orderby: options.orderby ?? "date",
    order: options.order ?? "desc",
  });

  if (options.status && options.status !== "any") {
    query.set("status", options.status);
  }

  if (options.search) {
    query.set("search", options.search);
  }

  if (options.after) {
    query.set("after", options.after);
  }

  if (options.before) {
    query.set("before", options.before);
  }

  const response = await fetch(
    `${baseUrl(config)}/orders?${query.toString()}`,
    {
      headers: headers(config),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `WooCommerce orders request failed (${response.status}): ${message.slice(0, 200)}`,
    );
  }

  const data = (await response.json()) as WooOrder[];
  const total = Number(response.headers.get("x-wp-total") ?? data.length);
  const totalPages = Number(
    response.headers.get("x-wp-totalpages") ?? (data.length > 0 ? 1 : 0),
  );

  return {
    orders: data,
    hasMore: page < totalPages,
    total,
    totalPages,
  };
}

// GET /wp-json/wc/v3/orders/{id}
export async function getOrderById(id: number): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrder>(`${baseUrl(config)}/orders/${id}`, {
    headers: headers(config),
  });
}

// POST /wp-json/wc/v3/orders
export async function createOrder(input: OrderCreateInput): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  const billing = billingPayload(input);
  const paymentMethod = input.paymentMethod ?? "cod";

  const payload = {
    status: input.status ?? "pending",
    payment_method: paymentMethod,
    payment_method_title:
      paymentMethod === "cod" ? "Cash on delivery" : "Online payment",
    set_paid: false,
    billing,
    shipping: billing,
    line_items: [{ product_id: input.productId, quantity: input.quantity }],
    customer_note: input.customerNote ?? "",
  };

  return serverFetch<WooOrder>(`${baseUrl(config)}/orders`, {
    method: "POST",
    headers: writeHeaders(config),
    body: JSON.stringify(payload),
  });
}

// PUT /wp-json/wc/v3/orders/{id}
export async function updateOrder(
  id: number,
  input: OrderUpdateInput,
): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  const payload: Record<string, unknown> = {};

  if (input.status) {
    payload.status = input.status;
  }

  const billing = billingPayload(input);
  if (Object.keys(billing).length > 0) {
    payload.billing = billing;
  }

  if (input.customerNote !== undefined) {
    payload.customer_note = input.customerNote;
  }

  return serverFetch<WooOrder>(`${baseUrl(config)}/orders/${id}`, {
    method: "PUT",
    headers: writeHeaders(config),
    body: JSON.stringify(payload),
  });
}

// PUT /wp-json/wc/v3/orders/{id} with meta_data only.
export async function updateOrderMeta(
  id: number,
  meta: Array<{ key: string; value: string }>,
): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrder>(`${baseUrl(config)}/orders/${id}`, {
    method: "PUT",
    headers: writeHeaders(config),
    body: JSON.stringify({ meta_data: meta }),
  });
}

// DELETE /wp-json/wc/v3/orders/{id}?force=true
export async function deleteOrder(id: number): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrder>(
    `${baseUrl(config)}/orders/${id}?force=true`,
    { method: "DELETE", headers: headers(config) },
  );
}

// GET /wp-json/wc/v3/orders/{id}/notes
export async function getOrderNotes(id: number): Promise<WooOrderNote[]> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrderNote[]>(
    `${baseUrl(config)}/orders/${id}/notes`,
    { headers: headers(config) },
  );
}

// POST /wp-json/wc/v3/orders/{id}/notes
export async function createOrderNote(
  id: number,
  input: OrderNoteInput,
): Promise<WooOrderNote> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrderNote>(`${baseUrl(config)}/orders/${id}/notes`, {
    method: "POST",
    headers: writeHeaders(config),
    body: JSON.stringify({
      note: input.note,
      customer_note: input.customerNote ?? false,
    }),
  });
}
