import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import OrderCreateForm from "@/components/orders/OrderCreateForm";
import { getCurrencySymbol } from "@/lib/currency";
import { getOrderProducts } from "@/lib/api/orders";
import { requirePermission } from "@/lib/core/session";

async function AddOrderContent() {
  await connection();
  await requirePermission("manageOrder");
  const currencySymbol = await getCurrencySymbol();
  const products = await getOrderProducts().catch(() => []);

  return (
    <OrderCreateForm products={products} currencySymbol={currencySymbol} />
  );
}

export default function AddOrderPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AddOrderContent />
    </Suspense>
  );
}
