import { Suspense } from "react";
import { connection } from "next/server";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import DashboardView from "@/components/dashboard/DashboardView";
import {
  getDashboardData,
  normalizeDashboardRange,
} from "@/lib/dashboard";

type SearchParams = Promise<{
  sf_range?: string | string[];
}>;

async function DashboardContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const range = normalizeDashboardRange(params.sf_range);
  const data = await getDashboardData(range);

  return <DashboardView data={data} />;
}

export default async function DashboardPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent searchParams={props.searchParams} />
    </Suspense>
  );
}