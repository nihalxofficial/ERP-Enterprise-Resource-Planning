import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierTrackingView from "@/components/courier/CourierTrackingView";
import { getSteadfastTrackingStatus } from "@/lib/api/courier";

type SearchParams = Promise<{
  mode?: string | string[];
  q?: string | string[];
}>;

async function TrackingContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  await requirePermission("viewCourier");
  const params = await searchParams;
  const rawMode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const rawQ = Array.isArray(params.q) ? params.q[0] : params.q;
  const mode =
    rawMode === "invoice" || rawMode === "tracking" ? rawMode : "cid";
  const query = (rawQ ?? "").trim();

  const initialResult = query
    ? await getSteadfastTrackingStatus(mode, query).catch(() => null)
    : null;

  return (
    <CourierTrackingView
      key={`${mode}|${query}`}
      initialMode={mode}
      initialQuery={query}
      initialResult={initialResult}
    />
  );
}

export default function CourierTrackingPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <TrackingContent searchParams={props.searchParams} />
    </Suspense>
  );
}

