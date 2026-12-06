import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductReturnRestockView from "@/components/products/ProductReturnRestockView";
import { getReturnRestockCandidates } from "@/lib/api/products";

async function ReturnRestockContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const params = await searchParams;
  const raw = params.q;
  const q = Array.isArray(raw) ? raw[0] ?? "" : raw ?? "";
  const rows = await getReturnRestockCandidates().catch(() => []);
  return <ProductReturnRestockView initialRows={rows} initialQuery={q} />;
}

export default function ProductReturnsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ReturnRestockContent searchParams={searchParams} />
    </Suspense>
  );
}
