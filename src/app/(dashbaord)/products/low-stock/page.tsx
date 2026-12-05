import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import LowStockView from "@/components/products/LowStockView";
import { getLowStockAlerts } from "@/lib/api/operations";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
}

async function LowStockContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const pageRaw = Number(first(params.page));
  const data = await getLowStockAlerts({
    q: first(params.q).trim(),
    status: first(params.status) || "all",
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1,
  });

  return <LowStockView key={JSON.stringify(data.filters)} initialData={data} />;
}

export default function LowStockPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <LowStockContent searchParams={searchParams} />
    </Suspense>
  );
}
