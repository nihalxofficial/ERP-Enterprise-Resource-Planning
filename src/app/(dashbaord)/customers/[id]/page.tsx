import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CustomerDetailView from "@/components/customers/CustomerDetailView";
import CustomersSkeleton from "@/components/customers/CustomersSkeleton";
import { getCustomerNotes } from "@/lib/api/operations";
import { backendFetch } from "@/lib/core/server";
import type { CustomerDetail } from "@/types";

async function getCustomerDetail(rawId: string): Promise<CustomerDetail | null> {
  try {
    return await backendFetch<CustomerDetail>(
      `/customers/${encodeURIComponent(rawId)}`,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("HTTP 404")) {
      return null;
    }
    throw error;
  }
}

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

  const notes = await getCustomerNotes(detail.customer.id);

  return (
    <CustomerDetailView
      detail={detail}
      initialNotes={notes}
      customerKey={detail.customer.id}
    />
  );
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
