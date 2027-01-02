import { requirePermission } from "@/lib/core/session";
import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import CustomerDetailView from "@/components/customers/CustomerDetailView";
import PageErrorState from "@/components/ui/PageErrorState";
import { getCustomerNotes } from "@/lib/api/operations";
import { backendFetch } from "@/lib/core/server";
import { getErrorMessage, isHttpStatus } from "@/lib/core/errors";
import { getAssignableEmployees } from "@/lib/api/users";
import type { CustomerDetail } from "@/types";

async function getCustomerDetail(rawId: string): Promise<CustomerDetail | null> {
  try {
    return await backendFetch<CustomerDetail>(
      `/customers/${encodeURIComponent(rawId)}`,
    );
  } catch (error) {
    if (isHttpStatus(error, 404)) {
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

  let detail: CustomerDetail | null = null;
  let loadError = "";
  try {
    detail = await getCustomerDetail(id);
  } catch (error) {
    loadError = getErrorMessage(error, "Customer could not be loaded.");
  }

  if (!detail) {
    if (loadError) {
      return (
        <PageErrorState
          title="Customer could not be loaded"
          message={loadError}
          backHref="/customers"
          backLabel="Back to customers"
        />
      );
    }
    return (
      <PageErrorState
        title="Customer not found"
        message="This customer may have been removed, has no orders in the selected store, or the link is no longer valid."
        backHref="/customers"
        backLabel="Back to customers"
        notFound
      />
    );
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
