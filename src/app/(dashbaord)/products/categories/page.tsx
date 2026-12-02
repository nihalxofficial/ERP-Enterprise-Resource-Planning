import { Suspense } from "react";
import { connection } from "next/server";
import ProductCategoriesView from "@/components/products/ProductCategoriesView";
import ProductsSkeleton from "@/components/products/ProductsSkeleton";
import { getProductCategories } from "@/lib/api/woocommerce";

async function CategoriesContent() {
  await connection();
  const categories = await getProductCategories().catch(() => []);
  return <ProductCategoriesView initialCategories={categories} />;
}

export default function ProductCategoriesPage() {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <CategoriesContent />
    </Suspense>
  );
}
