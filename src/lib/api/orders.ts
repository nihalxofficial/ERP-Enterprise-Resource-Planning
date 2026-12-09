import { backendFetch } from "@/lib/core/server";
import type { OrderDetail } from "@/types";

export async function getOrderDetail(id: number): Promise<OrderDetail> {
  return backendFetch<OrderDetail>(`/orders/${id}`);
}
