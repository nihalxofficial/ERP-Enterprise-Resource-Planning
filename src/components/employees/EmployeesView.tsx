"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SearchField } from "@heroui/react";
import {
  CalendarCheck,
  ListTodo,
  Pencil,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  Users,
  UserX,
} from "lucide-react";
import { toast } from "react-toastify";
import EmployeeEditDialog from "@/components/employees/EmployeeEditDialog";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import FilterSelect from "@/components/ui/FilterSelect";
import StatCard from "@/components/ui/StatCard";
import TablePagination from "@/components/ui/TablePagination";
import { exportEmployeesCsv } from "@/lib/action/exports";
import { deleteEmployeeAccount, updateUserRole } from "@/lib/action/users";
import { getErrorMessage } from "@/lib/core/errors";
import type {
  ManagedUser,
  ManagedUsersPageData,
  UserListFilters,
  UserRole,
  UserSortKey,
} from "@/types";

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "employee", label: "Employee" },
];

const FILTER_ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "user", label: "Users" },
  { value: "employee", label: "Employees" },
  { value: "admin", label: "Admins" },
];

const FILTER_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "role-asc", label: "Role" },
];

function buildQuery(filters: UserListFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.role !== "all") params.set("role", filters.role);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function roleClass(role: string): string {
  if (role === "admin") {
    return "border-indigo-200 bg-indigo-50 text-indigo-700";
  }
  if (role === "employee") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  return "border-slate-200 bg-slate-50 text-slate-600";
}

export default function EmployeesView({
  initialData,
  currentUserId,
  isAdmin = false,
}: {
  initialData: ManagedUsersPageData;
  currentUserId: string;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [users, setUsers] = useState(initialData.users);
  const [search, setSearch] = useState(initialData.filters.q);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editUser, setEditUser] = useState<ManagedUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const filters = initialData.filters;

  const navigate = (next: UserListFilters) => {
    const query = buildQuery(next);
    startTransition(() => {
      router.push(`/employees${query ? `?${query}` : ""}`);
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError("");
    try {
      await deleteEmployeeAccount(deleteTarget.id);
      setUsers((current) => current.filter((row) => row.id !== deleteTarget.id));
      toast.success(`${deleteTarget.email} deleted.`);
      setDeleteTarget(null);
      startTransition(() => router.refresh());
    } catch (requestError) {
      const message = getErrorMessage(requestError, "Account could not be deleted.");
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const changeRole = async (user: ManagedUser, role: UserRole) => {
    if (role === user.role) return;

    setSavingId(user.id);
    setError("");

    try {
      await updateUserRole(user.id, role);
      setUsers((current) =>
        current.map((row) =>
          row.id === user.id ? { ...row, role } : row,
        ),
      );
      toast.success(`${user.email} is now ${role}.`);
      startTransition(() => router.refresh());
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Role could not be updated.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <UserCog className="h-4 w-4 text-indigo-600" />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Employees
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Admin-only user management · {initialData.totalResults} matching accounts
          </p>
        </div>
        <div className="flex gap-2">
          <ExportCsvButton
            filename={`employees-${new Date().toISOString().slice(0, 10)}.csv`}
            onExport={() =>
              exportEmployeesCsv({
                q: filters.q,
                role: filters.role,
                status: filters.status,
                sort: filters.sort,
              })
            }
          />
          <Link
            href="/employees/attendance"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600 hover:text-indigo-600"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Attendance
          </Link>
          <Link
            href="/employees/tasks"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600 hover:text-indigo-600"
          >
            <ListTodo className="h-3.5 w-3.5" />
            Tasks
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[11px] text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label="Total Accounts"
          value={String(initialData.stats.total)}
          hint="Registered users"
          formula="All user accounts (admin + employee + user)."
          iconClassName="bg-indigo-50 text-indigo-600"
          icon={<Users className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Employees"
          value={String(initialData.stats.employees)}
          hint="Dashboard access"
          formula="Accounts with role employee or admin (dashboard access)."
          iconClassName="bg-emerald-50 text-emerald-600"
          icon={<ShieldCheck className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Users"
          value={String(initialData.stats.users)}
          hint="Awaiting promotion"
          formula="Accounts with role user (no dashboard access)."
          iconClassName="bg-slate-100 text-slate-600"
          icon={<UserCog className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Active"
          value={String(initialData.stats.active)}
          hint="Active accounts"
          formula="Accounts with status active."
          iconClassName="bg-emerald-50 text-emerald-600"
          icon={<UserCheck className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Suspended"
          value={String(initialData.stats.suspended)}
          hint="Suspended accounts"
          formula="Accounts with status suspended."
          iconClassName="bg-rose-50 text-rose-600"
          icon={<UserX className="h-[18px] w-[18px]" />}
        />
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <SearchField
              aria-label="Search users"
              className="w-full sm:w-64"
              value={search}
              onChange={setSearch}
              onSubmit={(value) =>
                navigate({ ...filters, q: value.trim(), page: 1 })
              }
              onClear={() => navigate({ ...filters, q: "", page: 1 })}
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Name, email, phone, code…" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>

            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
                hideLabel
                label="Filter role"
                value={filters.role}
                options={FILTER_ROLE_OPTIONS}
                onChange={(value) =>
                  navigate({
                    ...filters,
                    role: value as UserListFilters["role"],
                    page: 1,
                  })
                }
              />

              <FilterSelect
                hideLabel
                label="Filter status"
                value={filters.status}
                options={FILTER_STATUS_OPTIONS}
                onChange={(value) =>
                  navigate({
                    ...filters,
                    status: value as UserListFilters["status"],
                    page: 1,
                  })
                }
              />

              <FilterSelect
                hideLabel
                label="Sort users"
                value={filters.sort}
                options={SORT_OPTIONS}
                onChange={(value) =>
                  navigate({
                    ...filters,
                    sort: value as UserSortKey,
                    page: 1,
                  })
                }
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">User</th>
                <th className="px-4 py-3 font-bold">Role</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Orders</th>
                <th className="px-4 py-3 text-right font-bold">Customers</th>
                <th className="px-4 py-3 font-bold">Department</th>
                <th className="px-4 py-3 font-bold">Joined</th>
                <th className="px-4 py-3 font-bold">Last login</th>
                <th className="px-4 py-3 text-right font-bold">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => {
                const locked =
                  user.role === "admin" || user.id === currentUserId;

                return (
                  <tr
                    key={user.id}
                    className={`hover:bg-slate-50 ${
                      savingId === user.id ? "opacity-60" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {user.name}
                        {user.id === currentUserId && (
                          <span className="ml-2 text-[10px] font-medium text-slate-400">
                            you
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {user.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {locked || !isAdmin ? (
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold capitalize ${roleClass(user.role)}`}
                        >
                          {user.role}
                        </span>
                      ) : (
                        <FilterSelect
                          hideLabel
                          label="Role"
                          className="w-[150px]"
                          value={user.role}
                          options={ROLE_OPTIONS}
                          onChange={(value) => {
                            if (value === user.role) return;
                            changeRole(user, value as UserRole);
                          }}
                        />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                        {user.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                      {user.orderAssignments}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                      {user.customerAssignments}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {user.department || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(user.lastLoginAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                        {isAdmin && (
                          <Button
                            isIconOnly
                            size="sm"
                            variant="tertiary"
                            aria-label="Edit employee"
                            onClick={() => setEditUser(user)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        {isAdmin && !locked && (
                          <Button
                            isIconOnly
                            size="sm"
                            variant="dangerSoft"
                            aria-label="Delete employee"
                            onClick={() => setDeleteTarget(user)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-500">
                    No accounts match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={initialData.page}
          totalPages={initialData.totalPages}
          totalResults={initialData.totalResults}
          perPage={initialData.perPage}
          loading={isPending}
          itemLabel="accounts"
          onPageChange={(page) => navigate({ ...filters, page })}
        />
      </div>

      {editUser && (
        <EmployeeEditDialog
          key={editUser.id}
          user={editUser}
          onClose={() => setEditUser(null)}
          onSaved={(updated) => {
            setUsers((current) =>
              current.map((row) => (row.id === updated.id ? updated : row)),
            );
            setEditUser(null);
          }}
        />
      )}
      {deleteTarget && (
        <DeleteDialog
          open
          title="Delete account?"
          description={`Delete ${deleteTarget.name} (${deleteTarget.email}) and their Better Auth credentials, sessions, permissions, store access, tasks and assignments? This cannot be undone.`}
          confirmLabel="Delete account"
          busy={deleting}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

