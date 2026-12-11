import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import OrderDetailView from "@/components/orders/OrderDetailView";
import { getOrderAssignments, getOrderDetail, getOrderTimeline } from "@/lib/api/orders";
import { requirePermission } from "@/lib/core/session";
import type { OrderDetail, OrderTimelineItem } from "@/types";

async function loadOrderDetail(id: number): Promise<OrderDetail | null> {
  try {
    return await getOrderDetail(id);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("HTTP 404")) {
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
    notFound();
  }

  const detail = await loadOrderDetail(id);

  if (!detail) {
    notFound();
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
