import { erpFetch, erpMutation } from "@/lib/api/erp";
import type {
  OrderStatusTotal,
  SalesReport,
  WooOrder,
  WooOrderNote,
  WooProduct,
  WooProductCategory,
  WooProductVariation,
} from "@/types";

export async function getOrderStatusTotals(): Promise<OrderStatusTotal[]> {
  return erpFetch("/api/woocommerce/order-status-totals");
}

export async function getSalesReport(
  dateMin: string,
  dateMax: string,
): Promise<SalesReport> {
  const query = new URLSearchParams({ dateMin, dateMax });
  return erpFetch(`/api/woocommerce/sales-report?${query.toString()}`);
}

export async function getRecentOrders(
  afterDate: string,
  maxPages = 5,
): Promise<WooOrder[]> {
  const query = new URLSearchParams({
    afterDate,
    maxPages: String(maxPages),
  });
  return erpFetch(`/api/woocommerce/recent-orders?${query.toString()}`);
}

export async function getProducts(maxPages = 5): Promise<WooProduct[]> {
  return erpFetch(`/api/woocommerce/products?maxPages=${maxPages}`);
}

export async function getProductsPage(options: {
  page: number;
  perPage: number;
  search?: string;
  stockStatus?: "instock" | "outofstock";
  productType?: "simple" | "variable";
  orderby: "date" | "title" | "price";
  order: "asc" | "desc";
}): Promise<{ products: WooProduct[]; total: number; totalPages: number }> {
  const query = new URLSearchParams({
    page: String(options.page),
    perPage: String(options.perPage),
    orderby: options.orderby,
    order: options.order,
  });
  if (options.search) query.set("search", options.search);
  if (options.stockStatus) query.set("stockStatus", options.stockStatus);
  if (options.productType) query.set("productType", options.productType);

  return erpFetch(`/api/woocommerce/products/page?${query.toString()}`);
}

export async function getProductById(id: number): Promise<WooProduct> {
  return erpFetch(`/api/woocommerce/products/${id}`);
}

export async function getProductVariations(
  productId: number,
): Promise<WooProductVariation[]> {
  return erpFetch(`/api/woocommerce/products/${productId}/variations`);
}

export async function getProductVariationById(
  productId: number,
  variationId: number,
): Promise<WooProductVariation> {
  return erpFetch(
    `/api/woocommerce/products/${productId}/variations/${variationId}`,
  );
}

export async function getProductCategories(): Promise<WooProductCategory[]> {
  return erpFetch("/api/woocommerce/products/categories");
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

  return erpFetch(`/api/woocommerce/orders/page?${query.toString()}`);
}

export async function getOrderById(id: number): Promise<WooOrder> {
  return erpFetch(`/api/woocommerce/orders/${id}`);
}

export async function getOrderNotes(id: number): Promise<WooOrderNote[]> {
  return erpFetch(`/api/woocommerce/orders/${id}/notes`);
}

export async function wooWrite<T>(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  data?: unknown,
): Promise<T> {
  return erpMutation<T>(`/api/woocommerce${path}`, data, method);
}