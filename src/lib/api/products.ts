import { serverFetch } from "@/lib/core/server";
import type {
  WooProduct,
  WooProductCategory,
  WooProductVariation,
} from "@/types";

const baseUrl = (process.env.ERP_SERVER_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  "",
);

interface Envelope<T> {
  data: T;
}

export async function getProducts(maxPages = 5): Promise<WooProduct[]> {
  const response = await serverFetch<Envelope<WooProduct[]>>(
    `${baseUrl}/api/woocommerce/products?maxPages=${maxPages}`,
  );
  return response.data;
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

  const response = await serverFetch<
    Envelope<{ products: WooProduct[]; total: number; totalPages: number }>
  >(`${baseUrl}/api/woocommerce/products/page?${query.toString()}`);
  return response.data;
}

export async function getProductById(id: number): Promise<WooProduct> {
  const response = await serverFetch<Envelope<WooProduct>>(
    `${baseUrl}/api/woocommerce/products/${id}`,
  );
  return response.data;
}

export async function getProductVariations(
  productId: number,
): Promise<WooProductVariation[]> {
  const response = await serverFetch<Envelope<WooProductVariation[]>>(
    `${baseUrl}/api/woocommerce/products/${productId}/variations`,
  );
  return response.data;
}

export async function getProductVariationById(
  productId: number,
  variationId: number,
): Promise<WooProductVariation> {
  const response = await serverFetch<Envelope<WooProductVariation>>(
    `${baseUrl}/api/woocommerce/products/${productId}/variations/${variationId}`,
  );
  return response.data;
}

export async function getProductCategories(): Promise<WooProductCategory[]> {
  const response = await serverFetch<Envelope<WooProductCategory[]>>(
    `${baseUrl}/api/woocommerce/products/categories`,
  );
  return response.data;
}