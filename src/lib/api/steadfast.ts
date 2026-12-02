import { getSteadfastConfig, type SteadfastConfig } from "@/lib/config/env";
import { serverFetch } from "@/lib/core/server";
import type {
  SteadfastCreateOrderInput,
  SteadfastCreateOrderResult,
  SteadfastParcelList,
  SteadfastParcelStateKey,
  SteadfastParcelStates,
  SteadfastPaymentItem,
  SteadfastStats,
} from "@/types";

function headers(config: SteadfastConfig): HeadersInit {
  return {
    "Api-Key": config.apiKey,
    "Secret-Key": config.secretKey,
    Accept: "application/json",
  };
}

function writeHeaders(config: SteadfastConfig): HeadersInit {
  return { ...headers(config), "Content-Type": "application/json" };
}

function baseUrl(config: SteadfastConfig): string {
  return config.baseUrl;
}

// GET /get_balance
export async function getSteadfastBalance(): Promise<number> {
  const config = getSteadfastConfig();
  const data = await serverFetch<{ status: number; current_balance: number }>(
    `${baseUrl(config)}/get_balance`,
    { headers: headers(config) },
  );

  return Number(data.current_balance) || 0;
}

// GET /parcel_states - live current counts
export async function getSteadfastParcelStates(): Promise<SteadfastParcelStates> {
  const config = getSteadfastConfig();
  const data = await serverFetch<{
    status: number;
    states: SteadfastParcelStates;
  }>(`${baseUrl(config)}/parcel_states`, { headers: headers(config) });

  const states = data.states;

  return {
    in_review: {
      count: Number(states.in_review?.count) || 0,
      cod_amount: Number(states.in_review?.cod_amount) || 0,
    },
    delivery_processing: {
      count: Number(states.delivery_processing?.count) || 0,
      cod_amount: Number(states.delivery_processing?.cod_amount) || 0,
    },
    cod_processing: {
      count: Number(states.cod_processing?.count) || 0,
      cod_amount: Number(states.cod_processing?.cod_amount) || 0,
    },
    return_requests: {
      count: Number(states.return_requests?.count) || 0,
    },
  };
}

// GET /stats?from=YYYY-MM-DD&to=YYYY-MM-DD - outcomes for a date range
export async function getSteadfastStats(
  from: string,
  to: string,
): Promise<SteadfastStats> {
  const config = getSteadfastConfig();
  const query = new URLSearchParams({ from, to });

  return serverFetch<SteadfastStats>(
    `${baseUrl(config)}/stats?${query.toString()}`,
    { headers: headers(config) },
  );
}

// GET /parcel_states/{state}?page=N - live list, newest first
export async function getSteadfastParcelsByState(
  state: SteadfastParcelStateKey,
  page = 1,
): Promise<SteadfastParcelList> {
  const config = getSteadfastConfig();
  const query = new URLSearchParams({ page: String(page) });

  return serverFetch<SteadfastParcelList>(
    `${baseUrl(config)}/parcel_states/${state}?${query.toString()}`,
    { headers: headers(config) },
  );
}

// GET /payments - latest payouts (ten per page)
export async function getSteadfastPayments(
  page = 1,
): Promise<SteadfastPaymentItem[]> {
  const config = getSteadfastConfig();
  const query = new URLSearchParams({ page: String(page) });
  const data = await serverFetch<{
    status: number;
    payments: SteadfastPaymentItem[];
  }>(`${baseUrl(config)}/payments?${query.toString()}`, {
    headers: headers(config),
  });

  return Array.isArray(data.payments) ? data.payments : [];
}

// POST /create_order - book one parcel.
export async function createSteadfastOrder(
  input: SteadfastCreateOrderInput,
): Promise<SteadfastCreateOrderResult> {
  const config = getSteadfastConfig();
  const payload = {
    invoice: input.invoice,
    recipient_name: input.recipientName,
    recipient_phone: input.recipientPhone,
    recipient_address: input.recipientAddress,
    cod_amount: input.codAmount,
    note: input.note ?? "",
  };

  const data = await serverFetch<Record<string, unknown>>(
    `${baseUrl(config)}/create_order`,
    {
      method: "POST",
      headers: writeHeaders(config),
      body: JSON.stringify(payload),
    },
  );

  const consignment = (data.consignment ?? data.data ?? data) as Record<
    string,
    unknown
  >;
  const consignmentId = String(
    consignment.consignment_id ?? consignment.consignmentId ?? "",
  );
  const trackingCode = String(
    consignment.tracking_code ?? consignment.trackingCode ?? "",
  );
  const status = String(consignment.status ?? "in_review");

  if (!consignmentId) {
    const message =
      typeof data.message === "string" ? data.message : "No consignment returned";
    throw new Error(`SteadFast booking failed: ${message}`);
  }

  return { consignmentId, trackingCode, status };
}

// GET /fraud_check/score/{phone} - customer delivery & cancellation history
export async function getSteadfastFraudScore(phone: string): Promise<{
  deliveryRatio: number | null;
  cancellationRatio: number | null;
  totalReports: number;
  volumeBand?: string;
} | null> {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) {
    return null;
  }

  try {
    const config = getSteadfastConfig();
    const data = await serverFetch<{
      delivery_ratio?: number | null;
      cancellation_ratio?: number | null;
      total_reports?: number;
      volume_band?: string;
    }>(`${baseUrl(config)}/fraud_check/score/${encodeURIComponent(digits)}`, {
      headers: headers(config),
    });

    return {
      deliveryRatio:
        typeof data.delivery_ratio === "number" ? data.delivery_ratio : null,
      cancellationRatio:
        typeof data.cancellation_ratio === "number"
          ? data.cancellation_ratio
          : null,
      totalReports: Number(data.total_reports) || 0,
      volumeBand: data.volume_band,
    };
  } catch {
    return null;
  }
}
