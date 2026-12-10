export const maxDuration = 60;

import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import DashboardView from "@/components/dashboard/DashboardView";
import { backendFetch } from "@/lib/core/server";
import type { DashboardData, DashboardRangeKey } from "@/types";

const RANGES: DashboardRangeKey[] = [
  "today",
  "7days",
  "30days",
  "6months",
  "1year",
  "all",
];

function normalizeDashboardRange(
  value: string | string[] | undefined,
): DashboardRangeKey {
  const raw = Array.isArray(value) ? value[0] : value;
  return RANGES.includes(raw as DashboardRangeKey)
    ? (raw as DashboardRangeKey)
    : "6months";
}

function getDashboardData(
  rangeKey: DashboardRangeKey,
  wooRangeKey: DashboardRangeKey,
): Promise<DashboardData> {
  const query = new URLSearchParams({
    range: rangeKey,
    wooRange: wooRangeKey,
  });
  return backendFetch<DashboardData>(`/dashboard?${query.toString()}`);
}

type SearchParams = Promise<{
  sf_range?: string | string[];
  woo_range?: string | string[];
}>;

async function DashboardContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const sfRange = normalizeDashboardRange(params.sf_range);
  const wooRange = params.woo_range
    ? normalizeDashboardRange(params.woo_range)
    : "6months";
  const data = await getDashboardData(sfRange, wooRange);

  return <DashboardView key={data.generatedAt} data={data} />;
}

export default async function DashboardPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent searchParams={props.searchParams} />
    </Suspense>
  );
}