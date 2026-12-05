import { backendFetch } from "@/lib/core/server";
import type {
  ProductDetail,
  ProductListFilters,
  ProductsPageData,
  ReturnRestockRow,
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

export async function getReturnRestockCandidates(): Promise<
  ReturnRestockRow[]
> {
  return backendFetch<ReturnRestockRow[]>("/products/restock");
}

export async function getProductCategories(): Promise<WooProductCategory[]> {
  return backendFetch<WooProductCategory[]>("/products/categories");
}

export async function getProductVariations(productId: number) {
  const detail = await backendFetch<ProductDetail>(`/products/${productId}`);
  return detail.variations;
}

export async function getProductCost(
  id: number,
): Promise<{ cost: number; note: string | null; source: string } | null> {
  return backendFetch(`/products/${id}/cost`);
}