import { Suspense } from "react";
import { connection } from "next/server";
import CourierReturnsView from "@/components/courier/CourierReturnsView";
import CourierSkeleton from "@/components/courier/CourierSkeleton";
import { getSteadfastReturnRequests } from "@/lib/api/steadfast";

async function ReturnsContent() {
  await connection();
  const requests = await getSteadfastReturnRequests(1).catch(() => []);
  return <CourierReturnsView initialRequests={requests} />;
}

export default function CourierReturnsPage() {
  return (
    <Suspense fallback={<CourierSkeleton />}>
      <ReturnsContent />
    </Suspense>
  );
}
