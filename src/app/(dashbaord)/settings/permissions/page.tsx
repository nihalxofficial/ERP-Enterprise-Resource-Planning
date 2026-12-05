import { Suspense } from "react";
import { connection } from "next/server";
import AccountsSkeleton from "@/components/accounts/AccountsSkeleton";
import PermissionsView from "@/components/settings/PermissionsView";
import { getPermissions } from "@/lib/api/permissions";
import { requirePermission } from "@/lib/core/session";

async function Content() {
  await connection();
  await requirePermission("managePermissions");
  const data = await getPermissions();
  return <PermissionsView initialData={data} />;
}

export default function PermissionsPage() {
  return (
    <Suspense fallback={<AccountsSkeleton />}>
      <Content />
    </Suspense>
  );
}