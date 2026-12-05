import { Suspense } from "react";
import { connection } from "next/server";
import OrderCreateForm from "@/components/orders/OrderCreateForm";
import OrdersSkeleton from "@/components/orders/OrdersSkeleton";
import { getCurrencySymbol } from "@/lib/currency";
import { getOrderProducts } from "@/lib/api/orders";

async function AddOrderContent() {
  await connection();
  const currencySymbol = await getCurrencySymbol();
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
