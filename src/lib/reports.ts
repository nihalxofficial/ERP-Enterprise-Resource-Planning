import { backendFetch } from "@/lib/core/server";

export type ReportRangeKey = "7days" | "30days" | "6months" | "1year";

export interface ReportsData {
  rangeKey: ReportRangeKey;
  rangeLabel: string;
  currencySymbol: string;
  totalSales: number;
  totalOrders: number;
  salesSeries: Array<{ label: string; sales: number; orders: number }>;
  courierStats: {
    total: number;
    delivered: number;
    partial: number;
    cancelled: number;
    pending: number;
    successRate: number | null;
    cancelRate: number | null;
    returnRequestsCount: number;
  };
  warnings: string[];
}

export function normalizeReportRange(raw?: string | string[]): ReportRangeKey {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (val === "7days" || val === "30days" || val === "6months" || val === "1year") {
    return val;
  }
  return "30days";
}

export async function getReportsData(
  rangeKey: ReportRangeKey = "30days",
): Promise<ReportsData> {
  return backendFetch<ReportsData>(`/reports?range=${encodeURIComponent(rangeKey)}`);
}
