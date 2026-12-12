import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import { requirePermission } from "@/lib/core/session";
import CustomersView from "@/components/customers/CustomersView";
import { backendFetch } from "@/lib/core/server";
import { listManagedUsers } from "@/lib/api/users";
import type {
  CustomerFilterKey,
  CustomerListFilters,
  CustomerSortKey,
  CustomersPageData,
} from "@/types";

const FILTERS: CustomerFilterKey[] = ["all", "repeat", "cancelled", "single"];
const SORTS: CustomerSortKey[] = [
  "recent",
  "orders-desc",
  "spent-desc",
  "cancelled-desc",
];

function normalizeCustomerFilters(
  params: Record<string, string | string[] | undefined>,
): CustomerListFilters {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const pageRaw = Number(first(params.page));
  const filterRaw = first(params.filter);
  const sortRaw = first(params.sort);

  return {
    q: (first(params.q) ?? "").trim().slice(0, 100),
    page:
      Number.isFinite(pageRaw) && pageRaw > 0
        ? Math.min(Math.floor(pageRaw), 999)
        : 1,
    filter: FILTERS.includes(filterRaw as CustomerFilterKey)
      ? (filterRaw as CustomerFilterKey)
      : "all",
    sort: SORTS.includes(sortRaw as CustomerSortKey)
      ? (sortRaw as CustomerSortKey)
      : "recent",
  };
}

function getCustomersPageData(
  filters: CustomerListFilters,
): Promise<CustomersPageData> {
  const query = new URLSearchParams({
    q: filters.q,
    page: String(filters.page),
    filter: filters.filter,
    sort: filters.sort,
  });
  return backendFetch<CustomersPageData>(`/customers?${query.toString()}`);
}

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
  await requirePermission("viewOrders");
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
  const employees = await listManagedUsers({
    q: "",
    role: "employee",
    status: "active",
    sort: "name-asc",
    page: 1,
  })
    .then((result) =>
      result.users.map((user) => ({ id: user.id, name: user.name })),
    )
    .catch(() => []);

  return (
    <CustomersView
      key={viewKey}
      initialData={data}
      employees={employees}
    />
  );
}

export default async function CustomersPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <CustomersContent searchParams={props.searchParams} />
    </Suspense>
  );
}
