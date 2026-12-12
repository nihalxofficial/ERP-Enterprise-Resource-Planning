export const maxDuration = 60;

import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import { requirePermission } from "@/lib/core/session";
import ExpensesView from "@/components/expenses/ExpensesView";
import { getExpenseCategories, getExpenses } from "@/lib/api/expenses";
import { getCurrencySymbol } from "@/lib/currency";

async function Content() {
  await connection();
  await requirePermission("viewAccounts");
  const [data, categories] = await Promise.all([
    getExpenses(),
    getExpenseCategories().catch(() => []),
  ]);
  const currencySymbol = await getCurrencySymbol();

  return (
    <ExpensesView
      initialData={data}
      currencySymbol={currencySymbol}
      categories={categories}
    />
  );
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}