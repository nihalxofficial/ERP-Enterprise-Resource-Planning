import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierOperationsView from "@/components/courier/CourierOperationsView";
import {
  getCancelRequests,
  getCourierChanges,
  getParcelHistory,
  getReceivedLogs,
} from "@/lib/api/operations";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type TabKey = "cancel" | "changes" | "received" | "history";

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
}

async function OperationsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const rawTab = first(params.tab);
  const tab: TabKey = ["cancel", "changes", "received", "history"].includes(rawTab)
    ? (rawTab as TabKey)
    : "cancel";
  const q = first(params.q).trim();
  const status = first(params.status) || "all";
  const type = first(params.type) || "all";
  const pageRaw = Number(first(params.page));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;

  const data =
    tab === "cancel"
      ? await getCancelRequests({ q, status, page })
      : tab === "changes"
        ? await getCourierChanges({ q, type, page })
        : tab === "received"
          ? await getReceivedLogs({ q, page })
          : await getParcelHistory({ q, page });

  return (
    <CourierOperationsView
      key={JSON.stringify({ tab, data: data.filters })}
      tab={tab}
      initialData={data}
      q={q}
      status={status}
      type={type}
    />
  );
}

export default function CourierOperationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <OperationsContent searchParams={searchParams} />
    </Suspense>
  );
}
