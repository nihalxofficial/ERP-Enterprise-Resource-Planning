import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductCreateForm from "@/components/products/ProductCreateForm";
import { getProductCategories } from "@/lib/api/products";

async function AddProductLoader() {
  await connection();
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
