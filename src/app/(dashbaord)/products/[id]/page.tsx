import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ProductDetailView from "@/components/products/ProductDetailView";
import { getProductDetail } from "@/lib/api/products";
import { getCurrencySymbol } from "@/lib/currency";
import type { ProductDetail } from "@/types";

type Params = Promise<{ id: string }>;

async function ProductContent({ params }: { params: Params }) {
  await connection();
  await requirePermission("viewProducts");
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200/80 bg-white/90 p-6 soft-card">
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
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200/80 bg-white/90 p-6 soft-card">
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
      currencySymbol={await getCurrencySymbol()}
    />
  );
}

export default function ProductDetailPage(props: { params: Params }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}
