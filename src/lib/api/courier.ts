import { serverFetch } from "@/lib/core/server";
import type {
  SteadfastParcelList,
  SteadfastParcelStateKey,
  SteadfastParcelStates,
  SteadfastPaymentItem,
  SteadfastReturnRequestItem,
  SteadfastStats,
  SteadfastTrackingResult,
} from "@/types";

const baseUrl = (process.env.ERP_SERVER_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  "",
);

interface Envelope<T> {
  data: T;
}

export async function getSteadfastBalance(): Promise<number> {
  const response = await serverFetch<Envelope<number>>(
    `${baseUrl}/api/steadfast/get_balance`,
  );
  return response.data;
}

export async function getSteadfastParcelStates(): Promise<SteadfastParcelStates> {
  const response = await serverFetch<Envelope<SteadfastParcelStates>>(
    `${baseUrl}/api/steadfast/parcel_states`,
  );
  return response.data;
}

export async function getSteadfastStats(
  from: string,
  to: string,
): Promise<SteadfastStats> {
  const query = new URLSearchParams({ from, to });
  const response = await serverFetch<Envelope<SteadfastStats>>(
    `${baseUrl}/api/steadfast/stats?${query.toString()}`,
  );
  return response.data;
}

export async function getSteadfastParcelsByState(
  state: SteadfastParcelStateKey,
  page = 1,
): Promise<SteadfastParcelList> {
  const response = await serverFetch<Envelope<SteadfastParcelList>>(
    `${baseUrl}/api/steadfast/parcel_states/${state}?page=${page}`,
  );
  return response.data;
}

export async function getSteadfastPayments(
  page = 1,
): Promise<SteadfastPaymentItem[]> {
  const response = await serverFetch<Envelope<SteadfastPaymentItem[]>>(
    `${baseUrl}/api/steadfast/payments?page=${page}`,
  );
  return response.data;
}

export async function getSteadfastFraudScore(phone: string): Promise<{
  deliveryRatio: number | null;
  cancellationRatio: number | null;
  totalReports: number;
  volumeBand?: string;
} | null> {
  const response = await serverFetch<
    Envelope<{
      deliveryRatio: number | null;
      cancellationRatio: number | null;
      totalReports: number;
      volumeBand?: string;
    } | null>
  >(`${baseUrl}/api/steadfast/fraud_check/score/${encodeURIComponent(phone)}`);
  return response.data;
}

export async function getSteadfastTrackingStatus(
  mode: "cid" | "invoice" | "tracking",
  query: string,
): Promise<SteadfastTrackingResult> {
  const params = new URLSearchParams({ mode, query });
  const response = await serverFetch<Envelope<SteadfastTrackingResult>>(
    `${baseUrl}/api/steadfast/tracking?${params.toString()}`,
  );
  return response.data;
}

export async function getSteadfastReturnRequests(
  page = 1,
): Promise<SteadfastReturnRequestItem[]> {
  const response = await serverFetch<Envelope<SteadfastReturnRequestItem[]>>(
    `${baseUrl}/api/steadfast/get_return_requests?page=${page}`,
  );
  return response.data;
}