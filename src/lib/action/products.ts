"use server";

import { backendMutation } from "@/lib/core/server";

export async function adjustProductStock(
  productId: number,
  input: {
    direction: "in" | "out" | "set";
    quantity: number;
    size?: string;
    note?: string;
  },
) {
  return backendMutation(`/products/${productId}/stock`, input, "PATCH");
}

export async function saveProductCost(
  productId: number,
  input: { cost: number; note?: string },
) {
  return backendMutation(`/products/${productId}/cost`, input, "PUT");
}

export async function resolveSizeReviewLine(lineId: number, size: string) {
  return backendMutation(`/products/size-review/${lineId}`, { size }, "PATCH");
}

export async function bulkAdjustProductStock(input: {
  ids: number[];
  action: "set" | "add" | "subtract";
  quantity: number;
  size?: string;
  note?: string;
}) {
  return backendMutation("/products/bulk-stock", input, "POST");
}
