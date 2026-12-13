import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import ActivityLogView from "@/components/settings/ActivityLogView";
import { getActivityLogs } from "@/lib/api/operations";
import { getWooOptions } from "@/lib/api/stores";
import { requireAuth } from "@/lib/core/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
}

async function ActivityContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requireAuth("admin");
  const params = await searchParams;
  const pageRaw = Number(first(params.page));
  const data = await getActivityLogs({
    domain: first(params.domain) || "all",
    q: first(params.q).trim(),
    date: first(params.date),
    role: first(params.role) || "all",
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1,
  });

  const stores = await getWooOptions().catch(() => []);

  return (
    <ActivityLogView
      key={JSON.stringify(data.filters)}
      initialData={data}
      stores={stores.map((store) => ({ id: store.id, name: store.name }))}
    />
  );
}

export default function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ActivityContent searchParams={searchParams} />
    </Suspense>
  );
}
