import { Suspense } from "react";
import { connection } from "next/server";
import { DatabaseBackup } from "lucide-react";
import Button from "@/components/ui/Button";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { requirePermission } from "@/lib/core/session";

async function BackupSettingsContent() {
  await connection();
  await requirePermission("manageBackup");
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <DatabaseBackup className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Backup & restore
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Interface preview only. No backup job is connected.
        </p>
      </div>

      <div className="soft-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">Database backup</p>
            <p className="text-[10px] text-slate-500">
              Preview action for scheduled backup and restore controls.
            </p>
          </div>
          <Button variant="primary" disabled>
            Run backup
          </Button>
        </div>
        <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center text-[11px] text-slate-500">
          No backup history. Backup execution is UI-only.
        </div>
      </div>
    </div>
  );
}

export default function BackupSettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <BackupSettingsContent />
    </Suspense>
  );
}
