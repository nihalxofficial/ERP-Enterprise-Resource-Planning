import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierScanView from "@/components/courier/CourierScanView";
import { getScanHistory } from "@/lib/api/courier";
import { requirePermission } from "@/lib/core/session";
import type { DashboardRangeKey } from "@/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const RANGES: DashboardRangeKey[] = [
  "today",
  "yesterday",
  "7days",
  "30days",
  "6months",
  "1year",
  "all",
];

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function normalizeRange(value: string): DashboardRangeKey {
  return RANGES.includes(value as DashboardRangeKey)
    ? (value as DashboardRangeKey)
    : "today";
}

async function ScanContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requirePermission("courier.scan");
  const params = await searchParams;
  const q = first(params.q).trim().slice(0, 100);
  const code = first(params.code).trim().slice(0, 100);
  const range = normalizeRange(first(params.range));
  const pageRaw = Number(first(params.page));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  const history = await getScanHistory({ q, range, page, perPage: 10 });

  return (
    <CourierScanView
      key={`${q}|${range}|${page}`}
      history={history}
      initialCode={code}
    />
  );
}

export default function CourierScanPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ScanContent searchParams={searchParams} />
    </Suspense>
  );
}

