import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import OrderDetailView from "@/components/orders/OrderDetailView";
import {
  getOrderActivity,
  getOrderAssignments,
  getOrderDetail,
} from "@/lib/api/orders";
import type {
  OrderActivityItem,
  OrderAssignmentItem,
  OrderDetail,
} from "@/types";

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
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const detail = await loadOrderDetail(id);

  if (!detail) {
    notFound();
  }

  const [activity, assignments] = await Promise.all([
    getOrderActivity(id).catch(() => [] as OrderActivityItem[]),
    getOrderAssignments(id).catch(() => [] as OrderAssignmentItem[]),
  ]);

  return (
    <OrderDetailView
      detail={detail}
      initialActivity={activity}
      initialAssignments={assignments}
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