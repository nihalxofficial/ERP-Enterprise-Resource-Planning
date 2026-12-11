import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import OrdersView from "@/components/orders/OrdersView";
import { listManagedUsers } from "@/lib/api/users";
import { backendFetch } from "@/lib/core/server";
import { isEditableOrderStatus } from "@/lib/order-status";
import type {
  DashboardRangeKey,
  OrderListFilters,
  OrderListPageData,
  OrderSortKey,
} from "@/types";

const SORT_KEYS: OrderSortKey[] = [
  "date-desc",
  "date-asc",
  "id-desc",
  "id-asc",
  "modified-desc",
];

function normalizeRange(
  value: string | string[] | undefined,
): DashboardRangeKey {
  const raw = Array.isArray(value) ? value[0] : value;
  if (
    raw === "today" ||
    raw === "yesterday" ||
    raw === "7days" ||
    raw === "30days" ||
    raw === "6months" ||
    raw === "1year" ||
    raw === "all"
  ) {
    return raw;
  }
  return "30days";
}

function normalizeOrderFilters(
  params: Record<string, string | string[] | undefined>,
): OrderListFilters {
  const statusRaw = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  const searchRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const pageRaw = Array.isArray(params.page) ? params.page[0] : params.page;
  const sortRaw = Array.isArray(params.sort) ? params.sort[0] : params.sort;
  const parsedPage = Number(pageRaw);

  return {
    status:
      statusRaw === "any" ||
      statusRaw === "return" ||
      statusRaw === "resend" ||
      statusRaw === "booked" ||
      (statusRaw && isEditableOrderStatus(statusRaw))
        ? statusRaw
        : "any",
    search: (searchRaw ?? "").trim().slice(0, 100),
    page:
      Number.isFinite(parsedPage) && parsedPage > 0
        ? Math.min(Math.floor(parsedPage), 999)
        : 1,
    range: normalizeRange(params.range),
    sort: SORT_KEYS.includes(sortRaw as OrderSortKey)
      ? (sortRaw as OrderSortKey)
      : "date-desc",
  };
}

function getOrdersPageData(
  filters: OrderListFilters,
): Promise<OrderListPageData> {
  const query = new URLSearchParams({
    status: filters.status,
    q: filters.search,
    page: String(filters.page),
    range: filters.range,
    sort: filters.sort,
  });
  return backendFetch<OrderListPageData>(`/orders?${query.toString()}`);
}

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
    <OrdersView key={viewKey} initialData={data} employees={employees} />
  );
}

export default async function OrdersPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <OrdersContent searchParams={props.searchParams} />
    </Suspense>
  );
}
