import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductHistoryView from "@/components/products/ProductHistoryView";
import { getStockMovements } from "@/lib/api/operations";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
}

async function ProductHistoryContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  await requirePermission("viewProducts");
  const params = await searchParams;
  const pageRaw = Number(first(params.page));
  const data = await getStockMovements({
    q: first(params.q).trim(),
    type: first(params.type) || "all",
    sort: first(params.sort) || "newest",
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1,
  });

  return <ProductHistoryView key={JSON.stringify(data.filters)} initialData={data} />;
}

export default function ProductHistoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProductHistoryContent searchParams={searchParams} />
    </Suspense>
  );
}

