"use server";

import { backendMutation } from "@/lib/core/server";
import type { ExpenseCreateInput, ExpenseItem } from "@/types";

export async function createExpense(
  input: ExpenseCreateInput,
): Promise<{ item: ExpenseItem; dbConnected: boolean }> {
  return backendMutation("/expenses", input, "POST");
}

export async function deleteExpense(
  id: number,
): Promise<{ deleted: boolean; id: number }> {
  return backendMutation(`/expenses/${id}`, null, "DELETE");
}