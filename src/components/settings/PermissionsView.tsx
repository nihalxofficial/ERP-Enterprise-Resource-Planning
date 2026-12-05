"use client";

import { useState } from "react";
import { Checkbox } from "@heroui/react";
import { ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { updateRolePermissions } from "@/lib/action/permissions";
import type { PermissionsData } from "@/types";

export default function PermissionsView({
  initialData,
}: {
  initialData: PermissionsData;
}) {
  const [roles, setRoles] = useState(initialData.roles);
  const [savingRole, setSavingRole] = useState<string | null>(null);

  const toggle = (
    role: string,
    key: string,
    value: boolean,
  ) => {
    setRoles((current) =>
      current.map((row) =>
        row.role === role
          ? { ...row, values: { ...row.values, [key]: value } }
          : row,
      ),
    );
  };

  const save = async (role: string) => {
    const row = roles.find((item) => item.role === role);
    if (!row) return;

    setSavingRole(role);
    try {
      await updateRolePermissions(role, row.values);
      toast.success(`${role} permissions saved.`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Permissions could not be saved.",
      );
    } finally {
      setSavingRole(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Roles &amp; permissions
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Rows are roles; columns are actions. Toggle and save per role.
        </p>
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="overflow-x-auto">
          <table className="min-w-max text-left text-[11px]">
            <thead className="bg-slate-50/80 text-[9px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="sticky left-0 z-10 min-w-[150px] bg-slate-50 px-4 py-3 font-bold">
                  Role
                </th>
                {initialData.permissions.map((permission) => (
                  <th
                    key={permission.key}
                    className="min-w-[110px] px-3 py-3 font-bold"
                  >
                    {permission.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roles.map((row) => (
                <tr key={row.role} className="hover:bg-slate-50">
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 font-semibold capitalize text-slate-900">
                    {row.role}
                  </td>
                  {initialData.permissions.map((permission) => (
                    <td key={permission.key} className="px-3 py-3">
                      <Checkbox
                        aria-label={`${row.role} ${permission.label}`}
                        isSelected={Boolean(row.values[permission.key])}
                        onChange={(value) =>
                          toggle(row.role, permission.key, value)
                        }
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="primary"
                      size="sm"
                      isPending={savingRole === row.role}
                      onClick={() => save(row.role)}
                    >
                      Save
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Admin has all permissions by default. Employee starts with operational
        access. User has no dashboard permissions until promoted. Changes are
        stored in PostgreSQL.
      </p>
    </div>
  );
}