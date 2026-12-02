import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CustomerDetailView from "@/components/customers/CustomerDetailView";
import CustomersSkeleton from "@/components/customers/CustomersSkeleton";
import { getCustomerDetail } from "@/lib/customers";

async function CustomerDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const detail = await getCustomerDetail(id);

  if (!detail) {
    notFound();
  }

  return <CustomerDetailView detail={detail} />;
}

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<CustomersSkeleton />}>
      <CustomerDetailContent params={params} />
    </Suspense>
  );
}
