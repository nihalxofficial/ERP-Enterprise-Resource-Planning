import { backendFetch } from "@/lib/core/server";
import type {
  OrderActivityItem,
  OrderAssignmentItem,
  OrderAssignmentPageData,
  OrderAssignmentView,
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

export async function getMyAssignments(): Promise<OrderAssignmentView[]> {
  return backendFetch<OrderAssignmentView[]>("/orders/assignments/mine");
}

export async function getAllAssignments(): Promise<OrderAssignmentView[]> {
  return backendFetch<OrderAssignmentView[]>("/orders/assignments");
}

export async function getAssignments(params: {
  q?: string;
  status?: string;
  sort?: string;
  range?: string;
  page?: number;
  perPage?: number;
}): Promise<OrderAssignmentPageData> {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  query.set("status", params.status ?? "any");
  query.set("sort", params.sort ?? "created-desc");
  query.set("range", params.range ?? "all");
  query.set("page", String(params.page ?? 1));
  query.set("perPage", String(params.perPage ?? 20));
  return backendFetch<OrderAssignmentPageData>(
    `/orders/assignments?${query.toString()}`,
  );
}
