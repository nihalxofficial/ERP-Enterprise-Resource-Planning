import { Suspense } from "react";
import { connection } from "next/server";
import ReportsSkeleton from "@/components/reports/ReportsSkeleton";
import ReportsView from "@/components/reports/ReportsView";
import { getReportsData, normalizeReportRange } from "@/lib/reports";

type SearchParams = Promise<{ range?: string | string[] }>;

async function ReportsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const range = normalizeReportRange((await searchParams).range);
  const data = await getReportsData(range);
  return <ReportsView key={range} initialData={data} />;
}

export default function ReportsPage(props: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<ReportsSkeleton />}>
      <ReportsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
