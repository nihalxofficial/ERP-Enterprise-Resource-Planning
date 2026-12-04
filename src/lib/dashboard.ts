import { backendFetch } from "@/lib/core/server";
import type {
  DashboardData,
  DashboardRange,
  DashboardRangeKey,
  DeliveryRatioMetric,
  RecentOrder,
  SteadfastStats,
  TopCustomer,
  TopProduct,
} from "@/types";

export interface SteadfastRangeSnapshot {
  range: DashboardRange;
  stats: SteadfastStats;
  delivery: DeliveryRatioMetric[];
  deliveryNote: string;
  hasData: boolean;
  emptyReason: string | null;
}

export interface WooRangeSnapshot {
  range: DashboardRange;
  recentOrders: RecentOrder[];
  topProducts: TopProduct[];
  topProductsNote: string;
  topCustomers: TopCustomer[];
}

export function normalizeDashboardRange(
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

  return "6months";
}

export async function getSteadfastRangeSnapshot(
  rangeKey: DashboardRangeKey = "6months",
): Promise<SteadfastRangeSnapshot> {
  return backendFetch<SteadfastRangeSnapshot>(
    `/dashboard/steadfast?range=${encodeURIComponent(rangeKey)}`,
  );
}

export async function getWooRangeSnapshot(
  rangeKey: DashboardRangeKey = "6months",
): Promise<WooRangeSnapshot> {
  return backendFetch<WooRangeSnapshot>(
    `/dashboard/woo?range=${encodeURIComponent(rangeKey)}`,
  );
}

export async function getDashboardData(
  rangeKey: DashboardRangeKey = "6months",
  wooRangeKey: DashboardRangeKey = "6months",
): Promise<DashboardData> {
  const query = new URLSearchParams({
    range: rangeKey,
    wooRange: wooRangeKey,
  });
  return backendFetch<DashboardData>(`/dashboard?${query.toString()}`);
}
