import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import OrderAssignmentsView from "@/components/employees/OrderAssignmentsView";
import { getAssignments } from "@/lib/api/orders";
import { getCustomerAssignments } from "@/lib/action/customers";
import { requireAuth } from "@/lib/core/session";
import type { DashboardRangeKey } from "@/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const RANGES: DashboardRangeKey[] = [
  "today",
  "yesterday",
  "7days",
  "30days",
  "6months",
  "1year",
  "all",
];

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function normalizeRange(value: string): DashboardRangeKey {
  return RANGES.includes(value as DashboardRangeKey)
    ? (value as DashboardRangeKey)
    : "all";
}

async function TasksContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const user = await requireAuth("admin", "employee");
  const params = await searchParams;
  const q = first(params.q).trim().slice(0, 100);
  const status = first(params.status) || "any";
  const sort = first(params.sort) || "created-desc";
  const range = normalizeRange(first(params.range));
  const pageRaw = Number(first(params.page));
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  const data = await getAssignments({ q, status, sort, range, page, perPage: 10 });
  const customerAssignments = await getCustomerAssignments().catch(() => []);

  return (
    <OrderAssignmentsView
      key={`${q}|${status}|${sort}|${range}|${page}`}
      data={data}
      currentUserId={user.id}
      isAdmin={user.role === "admin"}
      customerAssignments={customerAssignments}
    />
  );
}

export default function TasksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <TasksContent searchParams={searchParams} />
    </Suspense>
  );
}
