import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierAddView from "@/components/courier/CourierAddView";
import { backendFetch } from "@/lib/core/server";
import { requirePermission } from "@/lib/core/session";
import { getCurrencySymbol } from "@/lib/currency";
import type { UnbookedWooOrder } from "@/types";

function getUnbookedWooOrders(): Promise<UnbookedWooOrder[]> {
  return backendFetch<UnbookedWooOrder[]>("/courier/unbooked");
}

async function CourierAddContent() {
  await connection();
  await requirePermission("courier.book");
  const currencySymbol = await getCurrencySymbol();
  const unbookedOrders = await getUnbookedWooOrders();

  return (
    <CourierAddView
      unbookedOrders={unbookedOrders}
      currencySymbol={currencySymbol}
    />
  );
}

export default function CourierAddPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <CourierAddContent />
    </Suspense>
  );
}

