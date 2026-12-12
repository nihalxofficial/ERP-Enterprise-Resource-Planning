import { backendFetch } from "@/lib/core/server";
import type { ExpenseCategory, ExpensesData } from "@/types";

export async function getExpenses(): Promise<ExpensesData> {
  return backendFetch<ExpensesData>("/expenses");
}

export async function getExpenseCategories(): Promise<ExpenseCategory[]> {
  return backendFetch<ExpenseCategory[]>("/expenses/categories");
}