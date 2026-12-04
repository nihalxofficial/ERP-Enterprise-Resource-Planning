import { backendFetch } from "@/lib/core/server";
import type { ExpensesData } from "@/types";

export async function getExpenses(): Promise<ExpensesData> {
  return backendFetch<ExpensesData>("/expenses");
}