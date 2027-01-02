import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import PageErrorState from "@/components/ui/PageErrorState";
import { connection } from "next/server";
import ProductDetailView from "@/components/products/ProductDetailView";
import { getProductDetail } from "@/lib/api/products";
import { getCurrencySymbol } from "@/lib/currency";
import { getErrorMessage } from "@/lib/core/errors";
import type { ProductDetail } from "@/types";

type Params = Promise<{ id: string }>;

async function ProductContent({ params }: { params: Params }) {
  await connection();
  await requirePermission("viewProducts");
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return (
      <PageErrorState
        title="Product not found"
        message="This product ID is invalid or the link is no longer valid."
        backHref="/products"
        backLabel="Back to inventory"
        notFound
      />
    );
  }

  let product: ProductDetail | null = null;
  let errorMessage = "";

  try {
    product = await getProductDetail(id);
  } catch (error) {
    errorMessage = getErrorMessage(
      error,
      "Check the WooCommerce connection and try again.",
    );
  }

  if (!product) {
    return (
      <PageErrorState
        title="Product could not be loaded"
        message={
          errorMessage || "Check the WooCommerce connection and try again."
        }
        backHref="/products"
        backLabel="Back to inventory"
      />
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
