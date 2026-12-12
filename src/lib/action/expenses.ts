"use server";

import { backendMutation } from "@/lib/core/server";
import type { ExpenseCategory, ExpenseCreateInput, ExpenseItem } from "@/types";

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

export async function createExpenseCategory(
  name: string,
): Promise<ExpenseCategory> {
  return backendMutation("/expenses/categories", { name }, "POST");
}

export async function deleteExpenseCategory(
  id: number,
): Promise<{ deleted: boolean; id: number }> {
  return backendMutation(`/expenses/categories/${id}`, null, "DELETE");
}