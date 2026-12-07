import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierReturnsView from "@/components/courier/CourierReturnsView";
import { getSteadfastReturnRequests } from "@/lib/api/courier";
import { requirePermission } from "@/lib/core/session";

async function ReturnsContent() {
  await connection();
  await requirePermission("manageReturns");
  const requests = await getSteadfastReturnRequests(1).catch(() => []);
  return <CourierReturnsView initialRequests={requests} />;
}

export default function CourierReturnsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ReturnsContent />
    </Suspense>
  );
}
