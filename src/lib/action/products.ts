"use server";

import {
  getProductCategories,
  getProductCost,
  getProductVariations,
} from "@/lib/api/products";
import { backendMutation } from "@/lib/core/server";
import { getProductDetail } from "@/lib/products";
import type {
  ProductBulkStatusResult,
  ProductBulkStockInput,
  ProductCategoryCreateInput,
  ProductCategoryUpdateInput,
  ProductCreateInput,
  ProductCreateResult,
  ProductDetail,
  ProductStockAdjustmentInput,
  ProductUpdateInput,
  ProductVariationInput,
  WooProduct,
  WooProductCategory,
  WooProductStatus,
  WooProductVariation,
} from "@/types";

export async function loadProductDetail(id: number): Promise<ProductDetail> {
  return getProductDetail(id);
}

export async function loadProductCost(
  id: number,
): Promise<{ cost: number; note: string | null; source: string } | null> {
  return getProductCost(id);
}

export async function loadProductCategories(): Promise<WooProductCategory[]> {
  return getProductCategories();
}

export async function createProduct(
  input: ProductCreateInput,
): Promise<ProductCreateResult> {
  return backendMutation<ProductCreateResult>("/products", input, "POST");
}

export async function updateProduct(
  id: number,
  input: ProductUpdateInput,
): Promise<ProductDetail> {
  if (input.type) {
    const current = await getProductDetail(id);

    if (current.type === "variable" && input.type === "simple") {
      const variations = await getProductVariations(id);
      await Promise.all(
        variations.map((variation) =>
          deleteProductVariation(id, variation.id),
        ),
      );
      input.attributes = [];
    }
  }

  await backendMutation<WooProduct>(`/products/${id}`, input, "PATCH");

  if (input.status === "publish" && input.type !== "simple") {
    const variations = await getProductVariations(id).catch(() => []);
    const unpublished = variations.filter(
      (variation) => variation.status !== "publish",
    );
    if (unpublished.length > 0) {
      await Promise.all(
        unpublished.map((variation) =>
          updateProductVariation(id, variation.id, { status: "publish" }),
        ),
      );
    }
  }

  return getProductDetail(id);
}

export async function updateProductStock(
  id: number,
  input: ProductStockAdjustmentInput,
): Promise<WooProduct> {
  return backendMutation<WooProduct>(`/products/${id}/stock`, input, "PATCH");
}

export async function createProductVariation(
  productId: number,
  input: ProductVariationInput,
): Promise<WooProductVariation> {
  return backendMutation<WooProductVariation>(
    `/products/${productId}/variations`,
    input,
    "POST",
  );
}

export async function updateProductVariation(
  productId: number,
  variationId: number,
  input: ProductVariationInput,
): Promise<WooProductVariation> {
  return backendMutation<WooProductVariation>(
    `/products/${productId}/variations/${variationId}`,
    input,
    "PATCH",
  );
}

export async function updateProductVariationStock(
  productId: number,
  variationId: number,
  input: ProductStockAdjustmentInput,
): Promise<WooProductVariation> {
  return backendMutation<WooProductVariation>(
    `/products/${productId}/variations/${variationId}/stock`,
    input,
    "PATCH",
  );
}

export async function deleteProductVariation(
  productId: number,
  variationId: number,
): Promise<WooProductVariation> {
  return backendMutation<WooProductVariation>(
    `/products/${productId}/variations/${variationId}`,
    null,
    "DELETE",
  );
}

export async function bulkUpdateProductStock(
  input: ProductBulkStockInput,
): Promise<Array<{ id: number; error?: string }>> {
  return backendMutation<Array<{ id: number; error?: string }>>(
    "/products/bulk-stock",
    input,
    "POST",
  );
}

export async function bulkUpdateProductStatus(
  ids: number[],
  status: WooProductStatus,
): Promise<ProductBulkStatusResult> {
  return backendMutation<ProductBulkStatusResult>(
    "/products/bulk-status",
    { ids, status },
    "POST",
  );
}

export async function createProductCategory(input: ProductCategoryCreateInput) {
  return backendMutation<WooProductCategory>(
    "/products/categories",
    input,
    "POST",
  );
}

export async function updateProductCategory(
  id: number,
  input: ProductCategoryUpdateInput,
) {
  return backendMutation<WooProductCategory>(
    `/products/categories/${id}`,
    input,
    "PATCH",
  );
}

export async function deleteProductCategory(id: number) {
  return backendMutation<WooProductCategory>(
    `/products/categories/${id}`,
    null,
    "DELETE",
  );
}

export async function deleteProduct(
  id: number,
): Promise<{ deleted: true; id: number }> {
  return backendMutation<{ deleted: true; id: number }>(
    `/products/${id}`,
    null,
    "DELETE",
  );
}

interface RestockItem {
  productId: number;
  variationId?: number;
  quantity: number;
}

export async function restoreProductStocks(items: RestockItem[]) {
  return backendMutation<{
    succeeded: number;
    failed: number;
    errors: string[];
  }>("/products/restock", { items }, "POST");
}

export async function saveProductCost(
  id: number,
  cost: number,
  note?: string,
): Promise<{ cost: number; note: string | null; source: string }> {
  return backendMutation(`/products/${id}/cost`, { cost, note }, "PUT");
}