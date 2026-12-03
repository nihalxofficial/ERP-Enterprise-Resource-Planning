import { Suspense } from "react";
import { connection } from "next/server";
import OrdersSkeleton from "@/components/orders/OrdersSkeleton";
import OrdersView from "@/components/orders/OrdersView";
import { getOrdersPageData, normalizeOrderFilters } from "@/lib/orders";
import type { OrderListPageData } from "@/types";

type SearchParams = Promise<{
  status?: string | string[];
  q?: string | string[];
  page?: string | string[];
  range?: string | string[];
  sort?: string | string[];
}>;

async function OrdersContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const filters = normalizeOrderFilters(params);

  let data: OrderListPageData | null = null;
  let errorMessage = "";

  try {
    data = await getOrdersPageData(filters);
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
          Orders could not be loaded
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {errorMessage}
        </p>
      </div>
    );
  }

  const viewKey = [
    filters.status,
    filters.search,
    filters.page,
    filters.range,
    filters.sort,
  ].join("|");

  return <OrdersView key={viewKey} initialData={data} />;
}

export default async function OrdersPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersContent searchParams={props.searchParams} />
    </Suspense>
  );
}
