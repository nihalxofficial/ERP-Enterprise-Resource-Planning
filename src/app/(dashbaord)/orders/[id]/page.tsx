import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import PageErrorState from "@/components/ui/PageErrorState";
import { connection } from "next/server";
import OrderDetailView from "@/components/orders/OrderDetailView";
import {
  getOrderAssignments,
  getOrderDetail,
  getOrderTimeline,
} from "@/lib/api/orders";
import { requirePermission } from "@/lib/core/session";
import { getErrorMessage, isHttpStatus } from "@/lib/core/errors";
import type {
  OrderDetail,
  OrderTimelineItem,
} from "@/types";

async function loadOrderDetail(id: number): Promise<OrderDetail | null> {
  try {
    return await getOrderDetail(id);
  } catch (error) {
    if (isHttpStatus(error, 404)) {
      return null;
    }
    throw error;
  }
}

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  await requirePermission("viewOrders");
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) {
    return (
      <PageErrorState
        title="Order not found"
        message="This order ID is invalid or the link is no longer valid."
        backHref="/orders"
        backLabel="Back to orders"
        notFound
      />
    );
  }

  let detail: OrderDetail | null = null;
  let loadError = "";
  try {
    detail = await loadOrderDetail(id);
  } catch (error) {
    loadError = getErrorMessage(error, "Order could not be loaded.");
  }

  if (!detail) {
    if (loadError) {
      return (
        <PageErrorState
          title="Order could not be loaded"
          message={loadError}
          backHref="/orders"
          backLabel="Back to orders"
        />
      );
    }
    return (
      <PageErrorState
        title="Order not found"
        message="This order may have been deleted, belongs to another store, or is no longer available in WooCommerce."
        backHref="/orders"
        backLabel="Back to orders"
        notFound
      />
    );
  }

  const [timeline, assignments] = await Promise.all([
    getOrderTimeline(id).catch(() => [] as OrderTimelineItem[]),
    getOrderAssignments(id).catch(() => []),
  ]);
  const assigneeName =
    assignments[0]?.assigneeName || assignments[0]?.assigneeId || "";

  return (
    <OrderDetailView
      detail={detail}
      timeline={timeline}
      assigneeName={assigneeName}
    />
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
