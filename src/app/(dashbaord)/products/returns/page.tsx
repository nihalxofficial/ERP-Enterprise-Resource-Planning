import { Suspense } from "react";
import { connection } from "next/server";
import ProductReturnRestockView from "@/components/products/ProductReturnRestockView";
import ProductsSkeleton from "@/components/products/ProductsSkeleton";
import { getReturnRestockCandidates } from "@/lib/api/products";

async function ReturnRestockContent() {
  await connection();
  const rows = await getReturnRestockCandidates().catch(() => []);
  return <ProductReturnRestockView initialRows={rows} />;
}

export default function ProductReturnsPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ReturnRestockContent />
    </Suspense>
  );
}
