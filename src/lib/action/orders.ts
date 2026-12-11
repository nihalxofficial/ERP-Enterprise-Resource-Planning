"use server";

import { getOrderDetail } from "@/lib/api/orders";
import { backendMutation } from "@/lib/core/server";
import { requireAuth } from "@/lib/core/session";
import type {
  OrderAssignmentItem,
  OrderBulkResult,
  OrderBulkUpdateInput,
  OrderDetail,
  OrderNoteInput,
  OrderUpdateInput,
  WooOrderNote,
} from "@/types";

export async function loadOrderDetail(id: number): Promise<OrderDetail> {
  return getOrderDetail(id);
}

export async function updateOrder(
  id: number,
  input: OrderUpdateInput,
): Promise<
  OrderDetail & {
    steadfastBooking?: {
      booked: boolean;
      consignmentId?: string;
      reason?: string;
    };
  }
> {
  return backendMutation(`/orders/${id}`, input, "PATCH");
}

export async function refundOrder(
  id: number,
  input: { amount: number; reason?: string; apiRefund?: boolean },
): Promise<{ id: number; amount: number }> {
  return backendMutation<{ id: number; amount: number }>(
    `/orders/${id}/refund`,
    input,
    "POST",
  );
}

export async function bulkUpdateOrders(
  input: OrderBulkUpdateInput,
): Promise<OrderBulkResult> {
  return backendMutation<OrderBulkResult>("/orders/bulk", input, "POST");
}

export async function assignOrder(
  orderId: number,
  input: { assigneeId: string; assigneeName?: string; note?: string },
): Promise<OrderAssignmentItem> {
  return backendMutation<OrderAssignmentItem>(
    `/orders/${orderId}/assignments`,
    input,
    "POST",
  );
}

export async function updateAssignmentStatus(
  orderId: number,
  assignmentId: number,
  status: string,
): Promise<OrderAssignmentItem> {
  return backendMutation<OrderAssignmentItem>(
    `/orders/${orderId}/assignments/${assignmentId}`,
    { status },
    "PATCH",
  );
}

export interface BulkAssignRow {
  id: number;
  ok: boolean;
  reason?: string;
}

export async function bulkAssignOrders(
  ids: number[],
  input: { assigneeId: string; assigneeName?: string; note?: string },
): Promise<BulkAssignRow[]> {
  return backendMutation<BulkAssignRow[]>(
    "/orders/bulk-assign",
    { ids, ...input },
    "POST",
  );
}



export async function createOrderNote(
  id: number,
  input: OrderNoteInput,
): Promise<WooOrderNote> {
  const actor = await requireAuth("admin", "employee");
  return backendMutation<WooOrderNote>(
    `/orders/${id}/notes`,
    {
      ...input,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
    },
    "POST",
  );
}
