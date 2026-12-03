import { erpFetch, erpMutation } from "@/lib/api/erp";
import type {
  SteadfastParcelList,
  SteadfastParcelStateKey,
  SteadfastParcelStates,
  SteadfastPaymentItem,
  SteadfastReturnRequestItem,
  SteadfastStats,
  SteadfastTrackingResult,
} from "@/types";

export async function getSteadfastBalance(): Promise<number> {
  return erpFetch("/api/steadfast/get_balance");
}

export async function getSteadfastParcelStates(): Promise<SteadfastParcelStates> {
  return erpFetch("/api/steadfast/parcel_states");
}

export async function getSteadfastStats(
  from: string,
  to: string,
): Promise<SteadfastStats> {
  const query = new URLSearchParams({ from, to });
  return erpFetch(`/api/steadfast/stats?${query.toString()}`);
}

export async function getSteadfastParcelsByState(
  state: SteadfastParcelStateKey,
  page = 1,
): Promise<SteadfastParcelList> {
  return erpFetch(`/api/steadfast/parcel_states/${state}?page=${page}`);
}

export async function getSteadfastPayments(
  page = 1,
): Promise<SteadfastPaymentItem[]> {
  return erpFetch(`/api/steadfast/payments?page=${page}`);
}

export async function getSteadfastFraudScore(phone: string): Promise<{
  deliveryRatio: number | null;
  cancellationRatio: number | null;
  totalReports: number;
  volumeBand?: string;
} | null> {
  return erpFetch(`/api/steadfast/fraud_check/score/${encodeURIComponent(phone)}`);
}

export async function getSteadfastTrackingStatus(
  mode: "cid" | "invoice" | "tracking",
  query: string,
): Promise<SteadfastTrackingResult> {
  const params = new URLSearchParams({ mode, query });
  return erpFetch(`/api/steadfast/tracking?${params.toString()}`);
}

export async function getSteadfastReturnRequests(
  page = 1,
): Promise<SteadfastReturnRequestItem[]> {
  return erpFetch(`/api/steadfast/get_return_requests?page=${page}`);
}

export async function steadfastWrite<T>(
  path: string,
  data: unknown,
): Promise<T> {
  return erpMutation<T>(`/api/steadfast${path}`, data, "POST");
}