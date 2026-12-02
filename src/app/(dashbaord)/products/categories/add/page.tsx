import { Suspense } from "react";
import { connection } from "next/server";
import ProductCategoryAddView from "@/components/products/ProductCategoryAddView";
import ProductsSkeleton from "@/components/products/ProductsSkeleton";
import { getProductCategories } from "@/lib/api/woocommerce";

async function AddCategoryContent() {
  await connection();
  const categories = await getProductCategories().catch(() => []);
  return <ProductCategoryAddView categories={categories} />;
}

export default function AddProductCategoryPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <AddCategoryContent />
    </Suspense>
  );
}
