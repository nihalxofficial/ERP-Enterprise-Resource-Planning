import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import PermissionsView from "@/components/settings/PermissionsView";
import { getPermissions } from "@/lib/api/permissions";
import { requireAuth } from "@/lib/core/session";

async function Content() {
  await connection();
  await requireAuth("admin");
  const data = await getPermissions();
  return <PermissionsView initialData={data} />;
}

export default function PermissionsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}