import { Buffer } from "node:buffer";
import { getWooCommerceConfig, type WooCommerceConfig } from "@/lib/config/env";
import { serverFetch } from "@/lib/core/server";

interface OrderTotalResponse {
  slug: string;
  name: string;
  total: number | string;
}

export interface OrderStatusTotal {
  slug: string;
  name: string;
  total: number;
}

interface SalesReportResponse {
  total_sales?: number | string;
  total_orders: number;
  totals: Record<string, { sales: string; orders: number }>;
}

export interface SalesReport {
  totalSales: number;
  totalOrders: number;
  totals: Record<string, { sales: number; orders: number }>;
}

export interface WooOrderMeta {
  key: string;
  value: unknown;
}

export interface WooOrderLineItem {
  product_id: number;
  variation_id?: number;
  name?: string;
  quantity: number;
  total: string;
  meta_data?: WooOrderMeta[];
}

export interface WooProduct {
  id: number;
  name?: string;
  stock_status?: string;
  stock_quantity?: number | null;
  manage_stock?: boolean;
  low_stock_amount?: number | null;
  meta_data?: WooOrderMeta[];
  cost_of_goods_sold?: {
    values?: Array<{ defined_value?: number | string }>;
  };
}

export interface WooOrderBilling {
  first_name?: string;
  last_name?: string;
  email?: string;
  company?: string;
}

export interface WooOrder {
  id: number;
  number?: string;
  status: string;
  date_created: string;
  total: string;
  billing?: WooOrderBilling;
  meta_data?: WooOrderMeta[];
  line_items?: WooOrderLineItem[];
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
