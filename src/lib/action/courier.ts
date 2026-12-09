"use server";

import { getSteadfastTrackingStatus } from "@/lib/api/courier";
import { backendFetch, backendMutation } from "@/lib/core/server";
import type {
  SteadfastTrackingResult,
  SteadfastCreateOrderInput,
  SteadfastCreateOrderResult,
  SteadfastPickupRequestInput,
  SteadfastPickupRequestResult,
  SteadfastReturnRequestInput,
  SteadfastReturnRequestDetail,
  SteadfastReturnRequestItem,
} from "@/types";

export async function lookupSteadfastTracking(
  mode: "cid" | "invoice" | "tracking",
  query: string,
): Promise<SteadfastTrackingResult> {
  return getSteadfastTrackingStatus(mode, query);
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

export async function createSteadfastOrder(
  input: SteadfastCreateOrderInput,
): Promise<SteadfastCreateOrderResult> {
  return backendMutation<SteadfastCreateOrderResult>(
    "/courier/book",
    input,
    "POST",
  );
}

export async function resendSteadfastOrder(
  input: SteadfastCreateOrderInput,
): Promise<SteadfastCreateOrderResult> {
  return backendMutation<SteadfastCreateOrderResult>(
    "/courier/resend",
    input,
    "POST",
  );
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
