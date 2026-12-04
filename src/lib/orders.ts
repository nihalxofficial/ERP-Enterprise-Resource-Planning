import { backendFetch } from "@/lib/core/server";
import { isEditableOrderStatus } from "@/lib/order-status";
import type {
  DashboardRangeKey,
  OrderDetail,
  OrderListFilters,
  OrderListPageData,
  OrderProductOption,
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

export function normalizeOrderFilters(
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
      statusRaw === "any" || (statusRaw && isEditableOrderStatus(statusRaw))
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

export async function getOrdersPageData(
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

export async function getOrderDetail(id: number): Promise<OrderDetail> {
  return backendFetch<OrderDetail>(`/orders/${id}`);
}

export async function getOrderProducts(): Promise<OrderProductOption[]> {
  return backendFetch<OrderProductOption[]>("/orders/products");
}
