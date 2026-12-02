import { Suspense } from "react";
import { connection } from "next/server";
import OrderCreateForm from "@/components/orders/OrderCreateForm";
import OrdersSkeleton from "@/components/orders/OrdersSkeleton";
import { getCurrencyDisplay } from "@/lib/config/env";
import { getOrderProducts } from "@/lib/orders";

async function AddOrderContent() {
  await connection();
  const { currencySymbol } = getCurrencyDisplay();
  const products = await getOrderProducts().catch(() => []);

  return (
    <OrderCreateForm products={products} currencySymbol={currencySymbol} />
  );
}

export default function AddOrderPage() {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <AddOrderContent />
    </Suspense>
  );
}
