import { Suspense } from "react";
import { connection } from "next/server";
import BackupView from "@/components/settings/BackupView";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { getBackupsData } from "@/lib/api/backups";
import { requirePermission } from "@/lib/core/session";

async function BackupSettingsContent() {
  await connection();
  await requirePermission("manageBackup");
  const data = await getBackupsData();

  return <BackupView initialData={data} />;
}

export default function BackupSettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <BackupSettingsContent />
    </Suspense>
  );
}
