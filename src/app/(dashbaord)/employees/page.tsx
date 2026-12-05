import { Suspense } from "react";
import { connection } from "next/server";
import EmployeesView from "@/components/employees/EmployeesView";
import { listManagedUsers } from "@/lib/api/users";
import { requireAuth } from "@/lib/core/session";
import type { UserListFilters, UserRole, UserSortKey } from "@/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const ROLES: Array<UserRole | "all"> = ["all", "user", "employee", "admin"];
const STATUSES = ["all", "active", "suspended"];
const SORTS: UserSortKey[] = [
  "newest",
  "oldest",
  "name-asc",
  "name-desc",
  "role-asc",
];

function normalizeUserFilters(
  params: Record<string, string | string[] | undefined>,
): UserListFilters {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;
  const pageRaw = Number(first(params.page));
  const role = first(params.role);
  const status = first(params.status);
  const sort = first(params.sort);

  return {
    q: (first(params.q) ?? "").trim().slice(0, 100),
    role: ROLES.includes(role as UserRole | "all")
      ? (role as UserRole | "all")
      : "all",
    status: STATUSES.includes(status ?? "")
      ? (status as "active" | "suspended")
      : "all",
    sort: SORTS.includes(sort as UserSortKey)
      ? (sort as UserSortKey)
      : "newest",
    page:
      Number.isFinite(pageRaw) && pageRaw > 0
        ? Math.min(Math.floor(pageRaw), 999)
        : 1,
  };
}

async function EmployeesContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const admin = await requireAuth("admin");
  const filters = normalizeUserFilters(await searchParams);
  const data = await listManagedUsers(filters);
  const viewKey = JSON.stringify(data.filters);

  return (
    <EmployeesView
      key={viewKey}
      initialData={data}
      currentUserId={admin.id}
    />
  );
}

export default function EmployeesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 soft-card">
          Loading employees…
        </div>
      }
    >
      <EmployeesContent searchParams={searchParams} />
    </Suspense>
  );
}
