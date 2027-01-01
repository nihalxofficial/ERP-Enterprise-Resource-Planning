"use server";

import { getSteadfastTrackingStatus } from "@/lib/api/courier";
import {
  backendFetch,
  backendMutation,
  backendMutationOutcome,
} from "@/lib/core/server";
import { createSafeError } from "@/lib/core/errors";
import { getAppSettings } from "@/lib/settings/app-settings";
import { labelStoreFromSettings, type CourierLabelStore } from "@/lib/courier-labels";
import type {
  BookOrderResult,
  DashboardRangeKey,
  ScanResult,
  SteadfastTrackingResult,
  SteadfastCreateOrderInput,
  SteadfastCreateOrderResult,
  SteadfastPickupRequestInput,
  SteadfastPickupRequestResult,
  SteadfastReturnRequestInput,
  SteadfastReturnRequestDetail,
  CourierBookingRow,
  CourierSourceFilter,
  CourierStateFilter,
  SteadfastReturnRequestItem,
} from "@/types";

export async function lookupSteadfastTracking(
  mode: "cid" | "invoice" | "tracking",
  query: string,
): Promise<SteadfastTrackingResult> {
  return getSteadfastTrackingStatus(mode, query);
}

export async function bookOrders(orderIds: number[]): Promise<BookOrderResult[]> {
  return backendMutation<BookOrderResult[]>(
    "/courier/book-orders",
    { orderIds },
    "POST",
  );
}

export async function scanParcel(
  code: string,
  device: string,
  items?: Array<{ lineItemId: number; quantity: number }>,
): Promise<ScanResult> {
  return backendMutation<ScanResult>(
    "/scans",
    { code, device, ...(items ? { items } : {}) },
    "POST",
  );
}

export async function lookupSteadfastTrackingSafe(
  mode: "cid" | "invoice" | "tracking",
  query: string,
): Promise<
  | { ok: true; data: SteadfastTrackingResult }
  | { ok: false; error: string }
> {
  try {
    return { ok: true, data: await getSteadfastTrackingStatus(mode, query) };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Tracking status could not be loaded.",
    };
  }
}

export async function linkCourierBookingByCid(
  bookingId: number,
  consignmentId: string,
): Promise<CourierBookingRow> {
  return backendMutation<CourierBookingRow>(
    `/courier/bookings/${bookingId}/link`,
    { consignmentId },
    "POST",
  );
}

export type SteadfastBookingOutcome =
  | { status: "ok"; result: SteadfastCreateOrderResult }
  | { status: "error"; message: string; code?: string; field?: string };

export async function createSteadfastOrder(
  input: SteadfastCreateOrderInput,
): Promise<SteadfastCreateOrderResult> {
  return backendMutation<SteadfastCreateOrderResult>(
    "/courier/book",
    input,
    "POST",
  );
}

export async function createSteadfastOrderOutcome(
  input: SteadfastCreateOrderInput,
): Promise<SteadfastBookingOutcome> {
  const outcome = await backendMutationOutcome<SteadfastCreateOrderResult>(
    "/courier/book",
    input,
    "POST",
  );
  if (outcome.ok) return { status: "ok", result: outcome.data };
  return {
    status: "error",
    message: outcome.message,
    code: outcome.code,
    field: outcome.field,
  };
}

// The previous parcel may still be active (delivered, cancelled or returned is
// not yet final). Instead of a hard block, the server asks for confirmation;
// the caller re-sends with `force: true` after the admin confirms.
export type SteadfastResendOutcome =
  | { status: "ok"; result: SteadfastCreateOrderResult }
  | { status: "needs-confirmation"; message: string }
  | { status: "error"; message: string; code?: string; field?: string };

export async function resendSteadfastOrder(
  input: SteadfastCreateOrderInput,
): Promise<SteadfastResendOutcome> {
  const outcome = await backendMutationOutcome<SteadfastCreateOrderResult>(
    "/courier/resend",
    input,
    "POST",
  );

  if (outcome.ok) {
    return { status: "ok", result: outcome.data };
  }

  if (outcome.status === 409 && outcome.code === "ACTIVE_PARCEL") {
    return { status: "needs-confirmation", message: outcome.message };
  }

  if (outcome.field === "invoice") {
    return {
      status: "error",
      message: outcome.message,
      code: outcome.code,
      field: outcome.field,
    };
  }

  throw createSafeError(outcome.message, { status: outcome.status });
}

export async function createSteadfastBulkOrders(
  items: SteadfastCreateOrderInput[],
): Promise<{
  total: number;
  succeeded: number;
  failed: number;
  results: Array<{
    invoice: string;
    status: string;
    consignmentId?: string;
    trackingCode?: string;
    error?: string;
  }>;
}> {
  return backendMutation("/courier/book", { items }, "POST");
}

export async function createSteadfastReturnRequest(
  input: SteadfastReturnRequestInput,
): Promise<SteadfastReturnRequestItem> {
  return backendMutation<SteadfastReturnRequestItem>(
    "/courier/returns",
    input,
    "POST",
  );
}

export async function createSteadfastPickupRequest(
  input: SteadfastPickupRequestInput,
): Promise<SteadfastPickupRequestResult> {
  return backendMutation<SteadfastPickupRequestResult>(
    "/courier/pickups",
    input,
    "POST",
  );
}

export async function loadReturnRequestDetail(
  id: number,
): Promise<SteadfastReturnRequestDetail> {
  return backendFetch<SteadfastReturnRequestDetail>(`/courier/returns/${id}`);
}

// Every parcel matching the courier page filter (all pages), plus store
// info from Settings > General, for label printing.
export async function loadCourierLabels(
  filter: CourierStateFilter,
  range: DashboardRangeKey = "all",
  consignmentIds?: string[],
  search = "",
  sort = "newest",
  source: CourierSourceFilter = "all",
): Promise<{
  bookings: CourierBookingRow[];
  totalResults: number;
  currencySymbol: string;
  warnings: string[];
  store: CourierLabelStore;
}> {
  const query = new URLSearchParams({
    filter,
    range,
    sort,
  });
  if (source !== "all") query.set("source", source);
  if (search.trim()) query.set("q", search.trim());
  const [data, settings] = await Promise.all([
    backendFetch<{
      bookings: CourierBookingRow[];
      totalResults: number;
      currencySymbol: string;
      warnings: string[];
    }>(`/courier/labels?${query.toString()}`),
    getAppSettings(),
  ]);
  const bookings = consignmentIds?.length
    ? data.bookings.filter(
        (booking) =>
          consignmentIds.includes(booking.consignmentId) ||
          consignmentIds.includes(booking.trackingCode) ||
          consignmentIds.includes(booking.invoice),
      )
    : data.bookings;
  return {
    ...data,
    bookings,
    totalResults: bookings.length,
    store: labelStoreFromSettings(settings),
  };
}
