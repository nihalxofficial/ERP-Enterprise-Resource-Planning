import { Suspense } from "react";
import { connection } from "next/server";
import CourierAddView from "@/components/courier/CourierAddView";
import CourierSkeleton from "@/components/courier/CourierSkeleton";
import { getCurrencySymbol } from "@/lib/currency";
import { getUnbookedWooOrders } from "@/lib/courier";

async function CourierAddContent() {
  await connection();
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
    <Suspense fallback={<CourierSkeleton />}>
      <CourierAddContent />
    </Suspense>
  );
}
