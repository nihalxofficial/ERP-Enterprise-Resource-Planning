import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductCreateForm from "@/components/products/ProductCreateForm";
import { getProductCategories } from "@/lib/api/products";
import { requirePermission } from "@/lib/core/session";

async function AddProductLoader() {
  await connection();
  await requirePermission("manageProduct");
  const categories = await getProductCategories().catch(() => []);
  return <ProductCreateForm categories={categories} />;
}

export default function AddProductPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AddProductLoader />
    </Suspense>
  );
}
