"use server";

import { getProductCategories, getProductsPageData } from "@/lib/api/products";
import { getStockMovements } from "@/lib/api/operations";
import type { ProductListFilters } from "@/types";

function cell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(cell).join(",")];
  for (const row of rows) lines.push(row.map(cell).join(","));
  return `\ufeff${lines.join("\r\n")}`;
}

export async function exportProductsCsv(
  filters: ProductListFilters,
): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const data = await getProductsPageData({ ...filters, page });
    totalPages = data.totalPages;
    for (const product of data.products) {
      rows.push([
        product.id,
        product.name,
        product.sku,
        product.type,
        product.status,
        product.price,
        product.stockQuantity ?? "",
        product.stockStatus,
        product.manageStock ? "yes" : "no",
        product.lowStockAmount ?? "",
        product.variationCount,
        product.attributes.join(", "),
        product.image,
        product.dateCreated,
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);

  return toCsv(
    [
      "ID",
      "Name",
      "SKU",
      "Type",
      "Status",
      "Price",
      "Stock quantity",
      "Stock status",
      "Manage stock",
      "Low stock amount",
      "Variations",
      "Attributes",
      "Image URL",
      "Created",
    ],
    rows,
  );
}

export async function exportProductCategoriesCsv(): Promise<string> {
  const categories = await getProductCategories();
  return toCsv(
    ["ID", "Name", "Slug", "Parent", "Count", "Description", "Image URL"],
    categories.map((category) => [
      category.id,
      category.name,
      category.slug,
      category.parent,
      category.count,
      category.description,
      category.image?.src ?? "",
    ]),
  );
}

export async function exportProductHistoryCsv(filters: {
  q?: string;
  type?: string;
  sort?: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const data = await getStockMovements({ ...filters, page });
    totalPages = data.totalPages;
    for (const movement of data.items) {
      rows.push([
        movement.createdAt,
        movement.productName ?? movement.productId,
        movement.variationId ?? "",
        movement.type,
        movement.quantity,
        movement.beforeQty ?? "",
        movement.afterQty ?? "",
        movement.beforePrice ?? "",
        movement.afterPrice ?? "",
        movement.orderId ?? "",
        movement.actorName ?? movement.actorId ?? "",
        movement.note ?? "",
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 500);

  return toCsv(
    [
      "Date",
      "Product",
      "Variation",
      "Type",
      "Quantity",
      "Before qty",
      "After qty",
      "Before price",
      "After price",
      "Order",
      "Actor",
      "Note",
    ],
    rows,
  );
}
