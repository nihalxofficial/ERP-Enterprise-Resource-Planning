import { Suspense } from "react";
import { connection } from "next/server";
import CourierManageView from "@/components/courier/CourierManageView";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { requirePermission } from "@/lib/core/session";

async function Content() {
  await connection();
  await requirePermission("courier.resend");
  return <CourierManageView />;
}

export default function CourierManagePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}

