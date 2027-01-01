import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CourierReturnsView from "@/components/courier/CourierReturnsView";
import { getSteadfastReturnRequests } from "@/lib/api/courier";
import { requirePermission } from "@/lib/core/session";

import { getErrorMessage } from "@/lib/core/errors";
import type { SteadfastReturnRequestItem } from "@/types";

type SearchParams = Promise<{ page?: string | string[] }>;

async function ReturnsContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requirePermission("manageReturns");
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const pageNum = Number(rawPage);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? Math.floor(pageNum) : 1;

  let requests: SteadfastReturnRequestItem[] = [];
  let loadError = "";
  try {
    requests = await getSteadfastReturnRequests(page);
  } catch (error) {
    loadError = getErrorMessage(
      error,
      "Return requests could not be loaded from SteadFast.",
    );
  }

  return (
    <CourierReturnsView
      key={`returns-${page}`}
      initialRequests={requests}
      page={page}
      hasNextPage={requests.length >= 10}
      loadError={loadError}
    />
  );
}

export default function CourierReturnsPage(props: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ReturnsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
