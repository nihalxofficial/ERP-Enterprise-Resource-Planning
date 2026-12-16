import { backendFetch } from "@/lib/core/server";
import type {
  ProductDetail,
  ProductListFilters,
  ProductsPageData,
  WooProductCategory,
} from "@/types";

export function getProductsPageData(
  filters: ProductListFilters,
): Promise<ProductsPageData> {
  const query = new URLSearchParams({
    q: filters.q,
    page: String(filters.page),
    stock: filters.stock,
    type: filters.type,
    sort: filters.sort,
  });
  return backendFetch<ProductsPageData>(`/products?${query.toString()}`);
}

export async function getProductDetail(id: number): Promise<ProductDetail> {
  return backendFetch<ProductDetail>(`/products/${id}`);
}

export async function getProductCategories(): Promise<WooProductCategory[]> {
  return backendFetch<WooProductCategory[]>("/products/categories");
}