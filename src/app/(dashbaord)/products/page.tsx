import { Suspense } from "react";
import { connection } from "next/server";
import ProductsSkeleton from "@/components/products/ProductsSkeleton";
import ProductsView from "@/components/products/ProductsView";
import { getProductsPageData, normalizeProductFilters } from "@/lib/products";
import type { ProductsPageData } from "@/types";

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
  const params = await searchParams;
  const filters = normalizeProductFilters(params);

  let data: ProductsPageData | null = null;
  let errorMessage = "";

  try {
    data = await getProductsPageData(filters);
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

  return <ProductsView key={viewKey} initialData={data} />;
}

export default async function ProductsPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsContent searchParams={props.searchParams} />
    </Suspense>
  );
}