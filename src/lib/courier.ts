import { backendFetch } from "@/lib/core/server";
import type {
  CourierBookingsPageData,
  CourierStateFilter,
  UnbookedWooOrder,
} from "@/types";

const VALID_FILTERS: CourierStateFilter[] = [
  "all",
  "in_review",
  "delivery_processing",
  "cod_processing",
  "return_requests",
];

export function normalizeCourierFilter(value?: string): CourierStateFilter {
  return VALID_FILTERS.includes(value as CourierStateFilter)
    ? (value as CourierStateFilter)
    : "all";
}

export async function getCourierBookingsData(
  filter: CourierStateFilter = "all",
  page = 1,
): Promise<CourierBookingsPageData> {
  const query = new URLSearchParams({
    filter,
    page: String(page),
  });
  return backendFetch<CourierBookingsPageData>(`/courier?${query.toString()}`);
}

export async function getUnbookedWooOrders(): Promise<UnbookedWooOrder[]> {
  return backendFetch<UnbookedWooOrder[]>("/courier/unbooked");
}
