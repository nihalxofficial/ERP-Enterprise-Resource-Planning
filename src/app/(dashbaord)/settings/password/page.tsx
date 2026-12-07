import { Suspense } from "react";
import { connection } from "next/server";
import PasswordView from "@/components/settings/PasswordView";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { requireAuth } from "@/lib/core/session";

async function PasswordContent() {
  await connection();
  await requireAuth("admin", "employee");
  return <PasswordView />;
}

export default function PasswordSettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <PasswordContent />
    </Suspense>
  );
}
