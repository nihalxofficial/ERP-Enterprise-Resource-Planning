import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierBookingsView from "@/components/courier/CourierBookingsView";
import { backendFetch } from "@/lib/core/server";
import type {
  CourierBookingsPageData,
  CourierSourceFilter,
  CourierStateFilter,
  DashboardRangeKey,
} from "@/types";

const VALID_FILTERS: CourierStateFilter[] = [
  "all",
  "in_review",
  "delivery_processing",
  "cod_processing",
  "return_requests",
  "delivered",
  "cancelled",
  "hold",
  "exceptional",
  "manual_link",
];

const VALID_RANGES: DashboardRangeKey[] = [
  "today",
  "yesterday",
  "7days",
  "30days",
  "6months",
  "1year",
  "all",
];

const VALID_SOURCES: CourierSourceFilter[] = ["all", "external", "internal"];

const VALID_SORTS = [
  "newest",
  "oldest",
  "invoice",
  "recipient",
  "cod-high",
  "cod-low",
] as const;

function normalizeCourierFilter(value?: string): CourierStateFilter {
  return VALID_FILTERS.includes(value as CourierStateFilter)
    ? (value as CourierStateFilter)
    : "all";
}

function normalizeCourierRange(value?: string): DashboardRangeKey {
  return VALID_RANGES.includes(value as DashboardRangeKey)
    ? (value as DashboardRangeKey)
    : "all";
}

function normalizeCourierSource(value?: string): CourierSourceFilter {
  return VALID_SOURCES.includes(value as CourierSourceFilter)
    ? (value as CourierSourceFilter)
    : "all";
}

function normalizeCourierSort(value?: string): string {
  return VALID_SORTS.includes(value as (typeof VALID_SORTS)[number])
    ? String(value)
    : "newest";
}

function getCourierBookingsData(
  filter: CourierStateFilter = "all",
  page = 1,
  range: DashboardRangeKey = "all",
  search = "",
  sort = "newest",
  source: CourierSourceFilter = "all",
): Promise<CourierBookingsPageData> {
  const query = new URLSearchParams({
    filter,
    range,
    page: String(page),
    sort,
  });
  if (source !== "all") query.set("source", source);
  if (search.trim()) query.set("q", search.trim());
  return backendFetch<CourierBookingsPageData>(`/courier?${query.toString()}`);
}

type SearchParams = Promise<{
  state?: string | string[];
  source?: string | string[];
  range?: string | string[];
  page?: string | string[];
  q?: string | string[];
  sort?: string | string[];
}>;

async function CourierContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  await requirePermission("viewCourier");
  const params = await searchParams;
  const rawState = Array.isArray(params.state) ? params.state[0] : params.state;
  const rawSource = Array.isArray(params.source)
    ? params.source[0]
    : params.source;
  const rawRange = Array.isArray(params.range) ? params.range[0] : params.range;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const rawSort = Array.isArray(params.sort) ? params.sort[0] : params.sort;
  const filter = normalizeCourierFilter(rawState);
  const source = normalizeCourierSource(rawSource);
  const range = normalizeCourierRange(rawRange);
  const search = (rawQuery ?? "").trim().slice(0, 100);
  const sort = normalizeCourierSort(rawSort);
  const pageNum = Number(rawPage);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? Math.floor(pageNum) : 1;

  let data: CourierBookingsPageData | null = null;
  let errorMessage = "";

  try {
    data = await getCourierBookingsData(
      filter,
      page,
      range,
      search,
      sort,
      source,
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
          Courier bookings could not be loaded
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
        SteadFast is one shared courier account across all Woo stores. Couriers,
        returns and COD shown here are shared (employees only see parcels linked
        to their permitted store).
      </p>
      <CourierBookingsView
        key={`${filter}|${source}|${range}|${page}`}
        initialData={data}
      />
    </div>
  );
}

export default function CourierPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <CourierContent searchParams={props.searchParams} />
    </Suspense>
  );
}

