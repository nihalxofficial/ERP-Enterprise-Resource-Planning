import { Suspense } from "react";
import { connection } from "next/server";
import ProductsSkeleton from "@/components/products/ProductsSkeleton";
import ProductDetailView from "@/components/products/ProductDetailView";
import { getCurrencyDisplay } from "@/lib/config/env";
import { getProductDetail } from "@/lib/products";
import type { ProductDetail } from "@/types";

type Params = Promise<{ id: string }>;

async function ProductContent({ params }: { params: Params }) {
  await connection();
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-bold text-slate-900">Invalid product id</h1>
      </div>
    );
  }

  let product: ProductDetail | null = null;
  let errorMessage = "";

  try {
    product = await getProductDetail(id);
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Check the WooCommerce connection and try again.";
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-bold text-slate-900">
          Product could not be loaded
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {errorMessage}
        </p>
      </div>
    );
  }

  return (
    <ProductDetailView
      initialData={product}
      currencySymbol={getCurrencyDisplay().currencySymbol}
    />
  );
}

export default function ProductDetailPage(props: { params: Params }) {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}