import { backendFetch } from "@/lib/core/server";
import type { OrderDetail, OrderProductOption } from "@/types";

export async function getOrderDetail(id: number): Promise<OrderDetail> {
  return backendFetch<OrderDetail>(`/orders/${id}`);
}

export async function getOrderProducts(): Promise<OrderProductOption[]> {
  return backendFetch<OrderProductOption[]>("/orders/products");
}
