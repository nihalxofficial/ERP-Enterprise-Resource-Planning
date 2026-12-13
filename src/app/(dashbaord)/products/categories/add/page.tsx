import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductCategoryAddView from "@/components/products/ProductCategoryAddView";
import { getProductCategories } from "@/lib/api/products";

async function AddCategoryContent() {
  await connection();
  await requirePermission("manageProduct");
  const categories = await getProductCategories().catch(() => []);
  return <ProductCategoryAddView categories={categories} />;
}

export default function AddProductCategoryPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AddCategoryContent />
    </Suspense>
  );
}

