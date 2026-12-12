import { Suspense } from "react";
import DashboardLoading from "@/components/ui/DashboardLoading";
import { connection } from "next/server";
import OrderAssignmentsView from "@/components/employees/OrderAssignmentsView";
import CustomerAssignmentsView from "@/components/employees/CustomerAssignmentsView";
import { getAssignments } from "@/lib/api/orders";
import { getCustomerAssignmentsPage } from "@/lib/action/customers";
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

  const cq = first(params.cq).trim().slice(0, 100);
  const cStatus = first(params.cstatus) || "any";
  const cSort = first(params.csort) || "created-desc";
  const cRange = normalizeRange(first(params.crange));
  const cPageRaw = Number(first(params.cpage));
  const cPage = Number.isFinite(cPageRaw) && cPageRaw > 0 ? cPageRaw : 1;

  const [data, customerData] = await Promise.all([
    getAssignments({ q, status, sort, range, page, perPage: 10 }),
    getCustomerAssignmentsPage({
      q: cq,
      status: cStatus,
      sort: cSort,
      range: cRange,
      page: cPage,
      perPage: 10,
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <OrderAssignmentsView
        key={`${q}|${status}|${sort}|${range}|${page}`}
        data={data}
        currentUserId={user.id}
        isAdmin={user.role === "admin"}
      />
      <CustomerAssignmentsView
        key={`${cq}|${cStatus}|${cSort}|${cRange}|${cPage}`}
        data={customerData}
        currentUserId={user.id}
        isAdmin={user.role === "admin"}
      />
    </div>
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
