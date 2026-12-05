"use server";

import { getOrderDetail } from "@/lib/api/orders";
import { backendMutation } from "@/lib/core/server";
import { requireAuth } from "@/lib/core/session";
import type {
  OrderBulkResult,
  OrderBulkUpdateInput,
  OrderCreateInput,
  OrderDetail,
  OrderNoteInput,
  OrderUpdateInput,
  WooOrderNote,
} from "@/types";

export async function loadOrderDetail(id: number): Promise<OrderDetail> {
  return getOrderDetail(id);
}

export async function createOrder(
  input: OrderCreateInput,
): Promise<{ id: number; number: string }> {
  return backendMutation<{ id: number; number: string }>(
    "/orders",
    input,
    "POST",
  );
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

export async function bulkUpdateOrders(
  input: OrderBulkUpdateInput,
): Promise<OrderBulkResult> {
  return backendMutation<OrderBulkResult>("/orders/bulk", input, "POST");
}

export async function deleteOrder(id: number): Promise<{ deleted: true; id: number }> {
  return backendMutation<{ deleted: true; id: number }>(
    `/orders/${id}`,
    null,
    "DELETE",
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
