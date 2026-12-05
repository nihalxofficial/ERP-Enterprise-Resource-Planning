import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductReturnRestockView from "@/components/products/ProductReturnRestockView";
import { getReturnRestockCandidates } from "@/lib/api/products";

async function ReturnRestockContent() {
  await connection();
  const rows = await getReturnRestockCandidates().catch(() => []);
  return <ProductReturnRestockView initialRows={rows} />;
}

export default function ProductReturnsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ReturnRestockContent />
    </Suspense>
  );
}
