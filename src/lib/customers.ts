import { backendFetch } from "@/lib/core/server";
import type {
  CustomerDetail,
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

export function normalizeCustomerFilters(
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

export async function getCustomersPageData(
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

export async function getCustomerDetail(
  rawId: string,
): Promise<CustomerDetail | null> {
  try {
    return await backendFetch<CustomerDetail>(
      `/customers/${encodeURIComponent(rawId)}`,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("HTTP 404")) {
      return null;
    }
    throw error;
  }
}
