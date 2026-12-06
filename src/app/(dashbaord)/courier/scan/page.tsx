import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import CourierScanView from "@/components/courier/CourierScanView";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

async function ScanContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return <CourierScanView initialCode={first(params.q)} />;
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