import { Suspense } from "react";
import { connection } from "next/server";
import StoresView from "@/components/settings/StoresView";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { getStoresData } from "@/lib/api/stores";
import { requirePermission } from "@/lib/core/session";

async function StoreSettingsContent() {
  await connection();
  await requirePermission("manageStore");
  const data = await getStoresData();

  return <StoresView initialData={data} />;
}

export default function StoreSettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <StoreSettingsContent />
    </Suspense>
  );
}
