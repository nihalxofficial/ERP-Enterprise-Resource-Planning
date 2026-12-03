import { Suspense } from "react";
import { connection } from "next/server";
import CustomersSkeleton from "@/components/customers/CustomersSkeleton";
import CustomersView from "@/components/customers/CustomersView";
import {
  getCustomersPageData,
  normalizeCustomerFilters,
} from "@/lib/customers";
import type { CustomersPageData } from "@/types";

type SearchParams = Promise<{
  q?: string | string[];
  page?: string | string[];
  filter?: string | string[];
  sort?: string | string[];
}>;

async function CustomersContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const filters = normalizeCustomerFilters(params);

  let data: CustomersPageData | null = null;
  let errorMessage = "";

  try {
    data = await getCustomersPageData(filters);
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
          Customers could not be loaded
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {errorMessage}
        </p>
      </div>
    );
  }

  const viewKey = [filters.q, filters.page, filters.filter, filters.sort].join("|");
  return <CustomersView key={viewKey} initialData={data} />;
}

export default async function CustomersPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<CustomersSkeleton />}>
      <CustomersContent searchParams={props.searchParams} />
    </Suspense>
  );
}
