import { Buffer } from "node:buffer";
import { getWooCommerceConfig, type WooCommerceConfig } from "@/lib/config/env";
import { serverFetch } from "@/lib/core/server";
import type {
  OrderCreateInput,
  OrderNoteInput,
  OrderStatusTotal,
  OrderUpdateInput,
  ProductBulkStockInput,
  ProductCreateInput,
  ProductCreateResult,
  ProductStockAdjustmentInput,
  ProductUpdateInput,
  ProductVariationInput,
  SalesReport,
  WooOrder,
  WooOrderNote,
  WooProduct,
  WooProductVariation,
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

function writeHeaders(config: WooCommerceConfig): HeadersInit {
  return { ...headers(config), "Content-Type": "application/json" };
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
    if (data.length < perPage) break;
  }

  return orders;
}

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
    if (data.length < perPage) break;
  }

  return products;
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
  const config = getWooCommerceConfig();
  const query = new URLSearchParams({
    page: String(options.page),
    per_page: String(options.perPage),
    orderby: options.orderby,
    order: options.order,
    status: "any",
  });
  if (options.search) query.set("search", options.search);
  if (options.stockStatus) query.set("stock_status", options.stockStatus);
  if (options.productType) query.set("type", options.productType);

  const response = await fetch(
    `${baseUrl(config)}/products?${query.toString()}`,
    {
      headers: headers(config),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `WooCommerce products request failed (${response.status}): ${message.slice(0, 200)}`,
    );
  }

  return {
    products: (await response.json()) as WooProduct[],
    total: Number(response.headers.get("x-wp-total") ?? 0),
    totalPages: Number(response.headers.get("x-wp-totalpages") ?? 0),
  };
}

export async function getProductById(id: number): Promise<WooProduct> {
  const config = getWooCommerceConfig();
  return serverFetch<WooProduct>(`${baseUrl(config)}/products/${id}`, {
    headers: headers(config),
  });
}

export async function getProductVariations(
  productId: number,
): Promise<WooProductVariation[]> {
  const config = getWooCommerceConfig();
  const variations: WooProductVariation[] = [];
  const perPage = 100;

  for (let page = 1; page <= 10; page += 1) {
    const query = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
    });
    const result = await serverFetch<WooProductVariation[]>(
      `${baseUrl(config)}/products/${productId}/variations?${query.toString()}`,
      { headers: headers(config) },
    );
    variations.push(...result);
    if (result.length < perPage) break;
  }

  return variations;
}

function productPayload(input: ProductCreateInput | ProductUpdateInput) {
  const payload: Record<string, unknown> = {};
  const source = input as ProductCreateInput;

  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.sku !== undefined) payload.sku = input.sku.trim();
  if (input.status !== undefined) payload.status = input.status;
  if (input.regularPrice !== undefined) payload.regular_price = input.regularPrice;
  if (input.salePrice !== undefined) payload.sale_price = input.salePrice;
  if (input.manageStock !== undefined) payload.manage_stock = input.manageStock;
  if (input.stockQuantity !== undefined) {
    payload.stock_quantity = input.stockQuantity;
  }
  if (input.lowStockAmount !== undefined) {
    payload.low_stock_amount = input.lowStockAmount;
  }
  if (input.description !== undefined) payload.description = input.description;
  if (input.imageUrl !== undefined) {
    payload.images = input.imageUrl.trim()
      ? [{ src: input.imageUrl.trim() }]
      : [];
  }
  if (input.categoryIds !== undefined) {
    payload.categories = input.categoryIds.map((id) => ({ id }));
  }
  if ("type" in input) payload.type = source.type;
  if ("attributes" in input && input.attributes) {
    payload.attributes = input.attributes;
  }

  return payload;
}

export async function createProduct(
  input: ProductCreateInput,
): Promise<ProductCreateResult> {
  const config = getWooCommerceConfig();
  const payload = {
    ...productPayload(input),
    type: input.type,
    status: input.status,
    manage_stock: input.manageStock,
    ...(input.manageStock ? { stock_quantity: input.stockQuantity ?? 0 } : {}),
    ...(input.type === "variable"
      ? { attributes: input.attributes ?? [] }
      : {}),
  };
  const product = await serverFetch<WooProduct>(`${baseUrl(config)}/products`, {
    method: "POST",
    headers: writeHeaders(config),
    body: JSON.stringify(payload),
  });
  const warnings: string[] = [];
  let variationsCreated = 0;

  if (input.type === "variable" && (input.variants?.length ?? 0) > 0) {
    for (const variant of input.variants ?? []) {
      try {
        await serverFetch<WooProductVariation>(
          `${baseUrl(config)}/products/${product.id}/variations`,
          {
            method: "POST",
            headers: writeHeaders(config),
            body: JSON.stringify({
              attributes: variant.attributes,
              regular_price: variant.regularPrice ?? input.regularPrice,
              sale_price: variant.salePrice ?? input.salePrice ?? "",
              manage_stock: input.manageStock,
              ...(input.manageStock
                ? { stock_quantity: variant.stockQuantity }
                : {}),
            }),
          },
        );
        variationsCreated += 1;
      } catch (error) {
        warnings.push(
          error instanceof Error
            ? error.message
            : "A product variation could not be created.",
        );
      }
    }
  }

  return { product, variationsCreated, warnings };
}

export async function updateProduct(
  id: number,
  input: ProductUpdateInput,
): Promise<WooProduct> {
  const config = getWooCommerceConfig();
  return serverFetch<WooProduct>(`${baseUrl(config)}/products/${id}`, {
    method: "PUT",
    headers: writeHeaders(config),
    body: JSON.stringify(productPayload(input)),
  });
}

export async function updateProductStock(
  id: number,
  input: ProductStockAdjustmentInput,
): Promise<WooProduct> {
  const product = await getProductById(id);
  const current = Number(product.stock_quantity ?? 0);
  const quantity =
    input.direction === "in"
      ? current + input.quantity
      : current - input.quantity;

  if (quantity < 0) {
    throw new Error("Stock out quantity cannot exceed available stock.");
  }

  return updateProduct(id, { manageStock: true, stockQuantity: quantity });
}

function variationPayload(input: ProductVariationInput) {
  const payload: Record<string, unknown> = {};

  if (input.attributes !== undefined) payload.attributes = input.attributes;
  if (input.sku !== undefined) payload.sku = input.sku.trim();
  if (input.status !== undefined) payload.status = input.status;
  if (input.regularPrice !== undefined) payload.regular_price = input.regularPrice;
  if (input.salePrice !== undefined) payload.sale_price = input.salePrice;
  if (input.manageStock !== undefined) payload.manage_stock = input.manageStock;
  if (input.stockQuantity !== undefined) payload.stock_quantity = input.stockQuantity;
  if (input.lowStockAmount !== undefined) payload.low_stock_amount = input.lowStockAmount;

  return payload;
}

export async function createProductVariation(
  productId: number,
  input: ProductVariationInput,
): Promise<WooProductVariation> {
  const config = getWooCommerceConfig();
  return serverFetch<WooProductVariation>(
    `${baseUrl(config)}/products/${productId}/variations`,
    {
      method: "POST",
      headers: writeHeaders(config),
      body: JSON.stringify(variationPayload(input)),
    },
  );
}

export async function updateProductVariation(
  productId: number,
  variationId: number,
  input: ProductVariationInput,
): Promise<WooProductVariation> {
  const config = getWooCommerceConfig();
  return serverFetch<WooProductVariation>(
    `${baseUrl(config)}/products/${productId}/variations/${variationId}`,
    {
      method: "PUT",
      headers: writeHeaders(config),
      body: JSON.stringify(variationPayload(input)),
    },
  );
}

export async function deleteProductVariation(
  productId: number,
  variationId: number,
): Promise<WooProductVariation> {
  const config = getWooCommerceConfig();
  return serverFetch<WooProductVariation>(
    `${baseUrl(config)}/products/${productId}/variations/${variationId}?force=true`,
    { method: "DELETE", headers: headers(config) },
  );
}

export async function bulkUpdateProductStock(
  input: ProductBulkStockInput,
): Promise<Array<{ id: number; error?: string }>> {
  const results = await Promise.all(
    input.ids.map(async (id) => {
      try {
        const product = await getProductById(id);
        if (product.type === "variable") {
          throw new Error("Variable products manage stock per variation.");
        }
        const current = Number(product.stock_quantity ?? 0);
        const next =
          input.action === "set"
            ? input.quantity
            : input.action === "add"
              ? current + input.quantity
              : current - input.quantity;
        if (next < 0) throw new Error("Stock cannot become negative.");
        await updateProduct(id, { manageStock: true, stockQuantity: next });
        return { id };
      } catch (error) {
        return {
          id,
          error:
            error instanceof Error ? error.message : "Stock update failed.",
        };
      }
    }),
  );

  return results;
}

export async function getProductCategories() {
  const config = getWooCommerceConfig();
  const query = new URLSearchParams({
    per_page: "100",
    orderby: "name",
    order: "asc",
  });

  return serverFetch<import("@/types").WooProductCategory[]>(
    `${baseUrl(config)}/products/categories?${query.toString()}`,
    { headers: headers(config) },
  );
}

export async function createProductCategory(
  input: import("@/types").ProductCategoryCreateInput,
) {
  const config = getWooCommerceConfig();
  const payload: Record<string, unknown> = {
    name: input.name.trim(),
  };

  if (input.parent && input.parent > 0) payload.parent = input.parent;
  if (input.description?.trim()) payload.description = input.description.trim();
  if (input.imageUrl?.trim()) payload.image = { src: input.imageUrl.trim() };

  return serverFetch<import("@/types").WooProductCategory>(
    `${baseUrl(config)}/products/categories`,
    {
      method: "POST",
      headers: writeHeaders(config),
      body: JSON.stringify(payload),
    },
  );
}

export async function updateProductCategory(
  id: number,
  input: import("@/types").ProductCategoryUpdateInput,
) {
  const config = getWooCommerceConfig();
  const payload: Record<string, unknown> = {};

  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.parent !== undefined) payload.parent = input.parent;
  if (input.description !== undefined) {
    payload.description = input.description.trim();
  }
  if (input.imageUrl !== undefined) {
    payload.image = input.imageUrl.trim()
      ? { src: input.imageUrl.trim() }
      : null;
  }

  return serverFetch<import("@/types").WooProductCategory>(
    `${baseUrl(config)}/products/categories/${id}`,
    {
      method: "PUT",
      headers: writeHeaders(config),
      body: JSON.stringify(payload),
    },
  );
}

export async function deleteProductCategory(id: number) {
  const config = getWooCommerceConfig();
  return serverFetch<import("@/types").WooProductCategory>(
    `${baseUrl(config)}/products/categories/${id}?force=true`,
    { method: "DELETE", headers: headers(config) },
  );
}

export async function deleteProduct(id: number): Promise<WooProduct> {
  const config = getWooCommerceConfig();
  return serverFetch<WooProduct>(
    `${baseUrl(config)}/products/${id}?force=true`,
    { method: "DELETE", headers: headers(config) },
  );
}

export async function updateProductVariationStock(
  productId: number,
  variationId: number,
  input: ProductStockAdjustmentInput,
): Promise<WooProductVariation> {
  const config = getWooCommerceConfig();
  const variation = await serverFetch<WooProductVariation>(
    `${baseUrl(config)}/products/${productId}/variations/${variationId}`,
    { headers: headers(config) },
  );
  const current = Number(variation.stock_quantity ?? 0);
  const next =
    input.direction === "in"
      ? current + input.quantity
      : current - input.quantity;

  if (next < 0) {
    throw new Error("Stock out quantity cannot exceed available stock.");
  }

  return serverFetch<WooProductVariation>(
    `${baseUrl(config)}/products/${productId}/variations/${variationId}`,
    {
      method: "PUT",
      headers: writeHeaders(config),
      body: JSON.stringify({ manage_stock: true, stock_quantity: next }),
    },
  );
}

function billingPayload(
  input: OrderCreateInput | OrderUpdateInput,
): Record<string, string> {
  const billing: Record<string, string> = {};
  const set = (key: string, value: string | undefined) => {
    if (value !== undefined) billing[key] = value;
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
  if (options.status && options.status !== "any") query.set("status", options.status);
  if (options.search) query.set("search", options.search);
  if (options.after) query.set("after", options.after);
  if (options.before) query.set("before", options.before);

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
  return { orders: data, hasMore: page < totalPages, total, totalPages };
}

export async function getOrderById(id: number): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrder>(`${baseUrl(config)}/orders/${id}`, {
    headers: headers(config),
  });
}

export async function createOrder(input: OrderCreateInput): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  const billing = billingPayload(input);
  const paymentMethod = input.paymentMethod ?? "cod";
  return serverFetch<WooOrder>(`${baseUrl(config)}/orders`, {
    method: "POST",
    headers: writeHeaders(config),
    body: JSON.stringify({
      status: input.status ?? "pending",
      payment_method: paymentMethod,
      payment_method_title:
        paymentMethod === "cod" ? "Cash on delivery" : "Online payment",
      set_paid: false,
      billing,
      shipping: billing,
      line_items: [{ product_id: input.productId, quantity: input.quantity }],
      customer_note: input.customerNote ?? "",
    }),
  });
}

export async function updateOrder(
  id: number,
  input: OrderUpdateInput,
): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  const payload: Record<string, unknown> = {};
  if (input.status) payload.status = input.status;
  const billing = billingPayload(input);
  if (Object.keys(billing).length > 0) payload.billing = billing;
  if (input.customerNote !== undefined) payload.customer_note = input.customerNote;

  return serverFetch<WooOrder>(`${baseUrl(config)}/orders/${id}`, {
    method: "PUT",
    headers: writeHeaders(config),
    body: JSON.stringify(payload),
  });
}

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

export async function deleteOrder(id: number): Promise<WooOrder> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrder>(`${baseUrl(config)}/orders/${id}?force=true`, {
    method: "DELETE",
    headers: headers(config),
  });
}

export async function getOrderNotes(id: number): Promise<WooOrderNote[]> {
  const config = getWooCommerceConfig();
  return serverFetch<WooOrderNote[]>(`${baseUrl(config)}/orders/${id}/notes`, {
    headers: headers(config),
  });
}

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
