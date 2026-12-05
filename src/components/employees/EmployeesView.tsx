"use client";

import { useState } from "react";
import { ShieldCheck, UserCog, Users } from "lucide-react";
import { toast } from "react-toastify";
import FilterSelect from "@/components/ui/FilterSelect";
import StatCard from "@/components/ui/StatCard";
import { updateUserRole } from "@/lib/action/users";
import type { ManagedUser, UserRole } from "@/types";

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "employee", label: "Employee" },
];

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
  initialUsers,
  currentUserId,
}: {
  initialUsers: ManagedUser[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const employees = users.filter((user) => user.role === "employee").length;
  const pending = users.filter((user) => user.role === "user").length;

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
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Role could not be updated.";
      setError(message);
      toast.error(message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <UserCog className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Employees
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Admin-only user management. Change User and Employee roles here.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[11px] text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Total Accounts"
          value={String(users.length)}
          hint="Registered users"
          iconClassName="bg-indigo-50 text-indigo-600"
          icon={<Users className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Employees"
          value={String(employees)}
          hint="Dashboard access"
          iconClassName="bg-emerald-50 text-emerald-600"
          icon={<ShieldCheck className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Users"
          value={String(pending)}
          hint="Awaiting promotion"
          iconClassName="bg-slate-100 text-slate-600"
          icon={<UserCog className="h-[18px] w-[18px]" />}
        />
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">User accounts</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Admin accounts are locked. Existing sessions see the change on their
            next request.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">User</th>
                <th className="px-4 py-3 font-bold">Role</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Department</th>
                <th className="px-4 py-3 font-bold">Joined</th>
                <th className="px-4 py-3 font-bold">Last login</th>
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
                      {locked ? (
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
                    <td className="px-4 py-3 text-slate-600">
                      {user.department || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(user.lastLoginAt)}
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No user accounts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
