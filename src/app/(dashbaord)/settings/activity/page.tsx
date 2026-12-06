import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ActivityLogView from "@/components/settings/ActivityLogView";
import { getActivityLogs } from "@/lib/api/operations";
import { requirePermission } from "@/lib/core/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
}

async function ActivityContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requirePermission("viewActivity");
  const params = await searchParams;
  const pageRaw = Number(first(params.page));
  const data = await getActivityLogs({
    domain: first(params.domain) || "all",
    q: first(params.q).trim(),
    date: first(params.date),
    role: first(params.role) || "all",
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1,
  });

  return <ActivityLogView key={JSON.stringify(data.filters)} initialData={data} />;
}

export default function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ActivityContent searchParams={searchParams} />
    </Suspense>
  );
}
