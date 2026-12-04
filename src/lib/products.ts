import { backendFetch } from "@/lib/core/server";
import type {
  ProductDetail,
  ProductListFilters,
  ProductSortKey,
  ProductsPageData,
  ProductStockFilter,
  ProductTypeFilter,
} from "@/types";

const STOCK_FILTERS: ProductStockFilter[] = [
  "all",
  "instock",
  "low",
  "outofstock",
];
const TYPE_FILTERS: ProductTypeFilter[] = ["all", "simple", "variable"];
const SORT_KEYS: ProductSortKey[] = [
  "date-desc",
  "date-asc",
  "name-asc",
  "name-desc",
  "price-asc",
  "price-desc",
];

export function normalizeProductFilters(
  params: Record<string, string | string[] | undefined>,
): ProductListFilters {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const pageRaw = Number(first(params.page));
  const sortRaw = first(params.sort);

  return {
    q: (first(params.q) ?? "").trim().slice(0, 100),
    page:
      Number.isFinite(pageRaw) && pageRaw > 0
        ? Math.min(Math.floor(pageRaw), 999)
        : 1,
    stock: STOCK_FILTERS.includes(first(params.stock) as ProductStockFilter)
      ? (first(params.stock) as ProductStockFilter)
      : "all",
    type: TYPE_FILTERS.includes(first(params.type) as ProductTypeFilter)
      ? (first(params.type) as ProductTypeFilter)
      : "all",
    sort: SORT_KEYS.includes(sortRaw as ProductSortKey)
      ? (sortRaw as ProductSortKey)
      : "date-desc",
  };
}

export async function getProductsPageData(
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

export interface ReturnRestockRow {
  orderId: number;
  orderNumber: string;
  customerName: string;
  status: string;
  dateCreated: string;
  items: Array<{
    productId: number;
    variationId?: number;
    name: string;
    quantity: number;
  }>;
  totalUnits: number;
}

export async function getReturnRestockCandidates(): Promise<
  ReturnRestockRow[]
> {
  return backendFetch<ReturnRestockRow[]>("/products/restock");
}
