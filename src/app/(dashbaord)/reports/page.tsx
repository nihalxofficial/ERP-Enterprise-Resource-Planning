import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import { requirePermission } from "@/lib/core/session";
import ReportsView from "@/components/reports/ReportsView";
import { backendFetch } from "@/lib/core/server";
import { getAppSettings, getSiteSlug } from "@/lib/settings/app-settings";
import type { EmployeePerformance, ReportRangeKey, ReportsData } from "@/types";

type SearchParams = Promise<{ range?: string | string[] }>;

const RANGES: ReportRangeKey[] = [
  "7days",
  "30days",
  "6months",
  "1year",
  "all",
];

function normalizeReportRange(raw?: string | string[]): ReportRangeKey {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return RANGES.includes(value as ReportRangeKey)
    ? (value as ReportRangeKey)
    : "30days";
}

function getReportsData(range: ReportRangeKey): Promise<ReportsData> {
  return backendFetch<ReportsData>(
    `/reports?range=${encodeURIComponent(range)}`,
  );
}

async function ReportsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requirePermission("viewReports");
  const range = normalizeReportRange((await searchParams).range);
  const [data, performance, settings] = await Promise.all([
    getReportsData(range),
    backendFetch<EmployeePerformance[]>("/reports/performance").catch(() => []),
    getAppSettings(),
  ]);
  return (
    <ReportsView
      key={range}
      initialData={data}
      performance={performance}
      appName={settings.appName}
      siteSlug={getSiteSlug(settings)}
    />
  );
}

export default function ReportsPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ReportsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
