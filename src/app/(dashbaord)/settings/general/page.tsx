import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import GeneralSettingsView from "@/components/settings/GeneralSettingsView";
import { getSettings } from "@/lib/api/settings";
import { requireAuth } from "@/lib/core/session";

async function Content() {
  await connection();
  await requireAuth("admin");
  const data = await getSettings();

  return <GeneralSettingsView initialSettings={data.settings} />;
}

export default function GeneralSettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}
