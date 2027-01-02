import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductsView from "@/components/products/ProductsView";
import { getProductsPageData, getSizeReviewItems } from "@/lib/api/products";
import type {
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

function normalizeProductFilters(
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

type SearchParams = Promise<{
  q?: string | string[];
  page?: string | string[];
  stock?: string | string[];
  type?: string | string[];
  sort?: string | string[];
}>;

async function ProductsContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  await requirePermission("viewProducts");
  const params = await searchParams;
  const filters = normalizeProductFilters(params);

  let data: ProductsPageData | null = null;
  let errorMessage = "";
  let sizeReviewItems: Awaited<ReturnType<typeof getSizeReviewItems>> = [];

  try {
    [data, sizeReviewItems] = await Promise.all([
      getProductsPageData(filters),
      getSizeReviewItems().catch(() => []),
    ]);
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Check the WooCommerce connection and try again.";
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200/80 bg-white/90 p-6 soft-card">
        <h1 className="text-lg font-bold text-slate-900">
          Products could not be loaded
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {errorMessage}
        </p>
      </div>
    );
  }

  const viewKey = [
    filters.q,
    filters.page,
    filters.stock,
    filters.type,
    filters.sort,
  ].join("|");

  return (
    <ProductsView
      key={viewKey}
      initialData={data}
      sizeReviewItems={sizeReviewItems}
    />
  );
}

export default async function ProductsPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProductsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
