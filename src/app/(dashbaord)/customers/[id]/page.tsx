import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CustomerDetailView from "@/components/customers/CustomerDetailView";
import { getCustomerNotes } from "@/lib/api/operations";
import { backendFetch } from "@/lib/core/server";
import { getAssignableEmployees } from "@/lib/api/users";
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
  await requirePermission("viewOrders");
  const { id } = await params;
  const detail = await getCustomerDetail(id);

  if (!detail) {
    notFound();
  }

  const notes = await getCustomerNotes(detail.customer.id);
  const employees = await getAssignableEmployees().catch(() => []);

  return (
    <CustomerDetailView
      detail={detail}
      initialNotes={notes}
      customerKey={detail.customer.id}
      employees={employees}
    />
  );
}

export default function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <CustomerDetailContent params={params} />
    </Suspense>
  );
}

