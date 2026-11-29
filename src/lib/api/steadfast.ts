import { getSteadfastConfig, STEADFAST_BASE_URL } from "@/lib/config/env";
import { serverFetch } from "@/lib/core/server";

export interface ParcelStatus {
  status: number;
  deliveryStatus: string;
  returnStatus?: string;
}

interface StatusResponse {
  status: number;
  delivery_status: string;
  return_status?: string;
}

function headers(): HeadersInit {
  const config = getSteadfastConfig();
  return {
    Accept: "application/json",
    "Api-Key": config.apiKey,
    "Secret-Key": config.secretKey,
  };
}

async function fetchStatus(path: string): Promise<ParcelStatus> {
  const data = await serverFetch<StatusResponse>(
    `${STEADFAST_BASE_URL}${path}`,
    { headers: headers() },
  );

  return {
    status: data.status,
    deliveryStatus: data.delivery_status,
    returnStatus: data.return_status,
  };
}

// The documented SteadFast API has no bulk parcel list or reschedule endpoint,
// so dashboard-wide courier metrics cannot be derived from these lookups.
export function getParcelStatusByConsignmentId(id: number | string) {
  return fetchStatus(`/status_by_cid/${encodeURIComponent(String(id))}`);
}

export function getParcelStatusByInvoice(invoice: string) {
  return fetchStatus(`/status_by_invoice/${encodeURIComponent(invoice)}`);
}

export function getParcelStatusByTrackingCode(code: string) {
  return fetchStatus(`/status_by_trackingcode/${encodeURIComponent(code)}`);
}

export async function getSteadfastBalance(): Promise<number> {
  const data = await serverFetch<{ current_balance: number }>(
    `${STEADFAST_BASE_URL}/get_balance`,
    { headers: headers() },
  );

  return data.current_balance;
}
