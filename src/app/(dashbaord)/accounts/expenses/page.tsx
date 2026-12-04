import { Suspense } from "react";
import { connection } from "next/server";
import AccountsSkeleton from "@/components/accounts/AccountsSkeleton";
import ExpensesView from "@/components/expenses/ExpensesView";
import { getExpenses } from "@/lib/api/expenses";
import { getCurrencySymbol } from "@/lib/currency";

async function Content() {
  await connection();
  const data = await getExpenses();
  const currencySymbol = await getCurrencySymbol();

  return <ExpensesView initialData={data} currencySymbol={currencySymbol} />;
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<AccountsSkeleton />}>
      <Content />
    </Suspense>
  );
}