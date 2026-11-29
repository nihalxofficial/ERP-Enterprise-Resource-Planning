import { Suspense } from "react";
import { connection } from "next/server";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import DashboardView from "@/components/dashboard/DashboardView";
import { getDashboardData } from "@/lib/dashboard";

async function DashboardContent() {
  // Keep data request-time so env or API changes are never baked into the shell.
  await connection();
  const data = await getDashboardData();
  return <DashboardView data={data} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
