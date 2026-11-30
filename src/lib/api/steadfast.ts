import { getSteadfastConfig, type SteadfastConfig } from "@/lib/config/env";
import { serverFetch } from "@/lib/core/server";

export type SteadfastParcelStateKey =
  | "in_review"
  | "delivery_processing"
  | "cod_processing"
  | "return_requests";

export interface SteadfastParcelStateCount {
  count: number;
  cod_amount: number;
}

export interface SteadfastParcelStates {
  in_review: SteadfastParcelStateCount;
  delivery_processing: SteadfastParcelStateCount;
  cod_processing: SteadfastParcelStateCount;
  return_requests: { count: number };
}

export interface SteadfastOutcome {
  count: number;
  cod_amount: number;
  share: number;
}

export interface SteadfastStats {
  status: number;
  from: string;
  to: string;
  total: { count: number; cod_amount: number };
  success_rate: number;
  cancel_rate: number;
  delivered: SteadfastOutcome;
  partial: SteadfastOutcome;
  cancelled: SteadfastOutcome;
  pending: SteadfastOutcome;
  approval: SteadfastOutcome;
}

export interface SteadfastParcelItem {
  consignment_id?: string | number;
  tracking_code?: string;
  invoice?: string;
  recipient_name?: string;
  recipient_phone?: string;
  recipient_address?: string;
  cod_amount?: string | number;
  delivery_status?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SteadfastParcelList {
  status: number;
  state: string;
  data: SteadfastParcelItem[];
  meta: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
    sort: string;
  };
}

export interface SteadfastPaymentItem {
  id?: string | number;
  payment_id?: string | number;
  amount?: string | number;
  paid_amount?: string | number;
  method?: string;
  payment_method?: string;
  paid_at?: string;
  created_at?: string;
  date?: string;
  parcel_count?: number;
  parcels_count?: number;
}

function headers(config: SteadfastConfig): HeadersInit {
  return {
    "Api-Key": config.apiKey,
    "Secret-Key": config.secretKey,
    Accept: "application/json",
  };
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
