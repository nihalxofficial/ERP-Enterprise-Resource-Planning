"use server";

import { backendMutation } from "@/lib/core/server";

export async function adjustProductStock(
  productId: number,
  input: {
    direction: "in" | "out";
    quantity: number;
    note?: string;
  },
) {
  return backendMutation(`/products/${productId}/stock`, input, "PATCH");
}
