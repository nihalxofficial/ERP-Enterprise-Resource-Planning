import { backendFetch } from "@/lib/core/server";
import type {
  OrderActivityItem,
  OrderAssignmentItem,
  OrderDetail,
  OrderTimelineItem,
} from "@/types";

export async function getOrderDetail(id: number): Promise<OrderDetail> {
  return backendFetch<OrderDetail>(`/orders/${id}`);
}

export async function getOrderActivity(
  id: number,
): Promise<OrderActivityItem[]> {
  return backendFetch<OrderActivityItem[]>(`/orders/${id}/activity`);
}

export async function getOrderAssignments(
  id: number,
): Promise<OrderAssignmentItem[]> {
  return backendFetch<OrderAssignmentItem[]>(`/orders/${id}/assignments`);
}

export async function getOrderTimeline(
  id: number,
): Promise<OrderTimelineItem[]> {
  return backendFetch<OrderTimelineItem[]>(`/orders/${id}/timeline`);
}