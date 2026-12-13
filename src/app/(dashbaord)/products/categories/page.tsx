import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductCategoriesView from "@/components/products/ProductCategoriesView";
import { getProductCategories } from "@/lib/api/products";

async function CategoriesContent() {
  await connection();
  await requirePermission("viewProducts");
  const categories = await getProductCategories().catch(() => []);
  return <ProductCategoriesView initialCategories={categories} />;
}

export default function ProductCategoriesPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <CategoriesContent />
    </Suspense>
  );
}

