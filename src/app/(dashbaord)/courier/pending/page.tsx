import { Suspense } from "react";
import { connection } from "next/server";
import DashboardLoading from "@/components/ui/DashboardLoading";
import CourierBookingsView from "@/components/courier/CourierBookingsView";
import { backendFetch } from "@/lib/core/server";
import { requirePermission } from "@/lib/core/session";
import type { CourierBookingsPageData, DashboardRangeKey } from "@/types";

const VALID_RANGES: DashboardRangeKey[] = [
  "today",
  "yesterday",
  "7days",
  "30days",
  "6months",
  "1year",
  "all",
];

const VALID_SORTS = [
  "newest",
  "oldest",
  "invoice",
  "recipient",
  "cod-high",
  "cod-low",
] as const;

function normalizeSort(value?: string): string {
  return VALID_SORTS.includes(value as (typeof VALID_SORTS)[number])
    ? String(value)
    : "newest";
}

function normalizeRange(value?: string): DashboardRangeKey {
  return VALID_RANGES.includes(value as DashboardRangeKey)
    ? (value as DashboardRangeKey)
    : "all";
}

type SearchParams = Promise<{
  page?: string | string[];
  range?: string | string[];
  q?: string | string[];
  sort?: string | string[];
}>;

async function PendingContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  await requirePermission("viewCourier");

  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const rawRange = Array.isArray(params.range) ? params.range[0] : params.range;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const rawSort = Array.isArray(params.sort) ? params.sort[0] : params.sort;
  const range = normalizeRange(rawRange);
  const search = (rawQuery ?? "").trim().slice(0, 100);
  const sort = normalizeSort(rawSort);
  const pageNum = Number(rawPage);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? Math.floor(pageNum) : 1;

  let data: CourierBookingsPageData | null = null;
  let errorMessage = "";

  try {
    const query = new URLSearchParams({
      filter: "pending",
      range,
      page: String(page),
      sort,
    });
    if (search) query.set("q", search);
    data = await backendFetch<CourierBookingsPageData>(
      `/courier?${query.toString()}`,
    );
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Check the SteadFast API keys and try again.";
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200/80 bg-white/90 p-6 soft-card">
        <h1 className="text-lg font-bold text-slate-900">
          Pending parcels could not be loaded
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {errorMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-3">
      <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
        Pending means a SteadFast parcel is approved and with the rider but not
        yet delivered. It lives in the delivery_processing state; the courier
        page shows the same shared account for every store.
      </p>
      <CourierBookingsView
        key={`pending|${range}|${page}`}
        initialData={data}
        basePath="/courier/pending"
      />
    </div>
  );
}

export default function CourierPendingPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <PendingContent searchParams={props.searchParams} />
    </Suspense>
  );
}
