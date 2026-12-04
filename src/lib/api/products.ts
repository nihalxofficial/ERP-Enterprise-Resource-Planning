import { backendFetch, backendMutation } from "@/lib/core/server";
import type { ProductDetail, WooProductCategory } from "@/types";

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

export async function saveProductCost(
  id: number,
  cost: number,
  note?: string,
): Promise<{ cost: number; note: string | null; source: string }> {
  return backendMutation(`/products/${id}/cost`, { cost, note }, "PUT");
}