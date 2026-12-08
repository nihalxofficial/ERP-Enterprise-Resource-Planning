"use client";

import { useState } from "react";
import { Checkbox } from "@heroui/react";
import { ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { updateRolePermissions } from "@/lib/action/permissions";
import { getErrorMessage } from "@/lib/core/errors";
import type { PermissionsData } from "@/types";

export default function PermissionsView({
  initialData,
}: {
  initialData: PermissionsData;
}) {
  const [roles, setRoles] = useState(initialData.roles);
  const [savingRole, setSavingRole] = useState<string | null>(null);

  const toggle = (role: string, key: string, value: boolean) => {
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
        getErrorMessage(error, "Permissions could not be saved."),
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
          Columns are roles; rows are permissions. Toggle and save per role.
        </p>
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="overflow-x-auto">
          <table className="w-full min-w-max text-left text-[11px]">
            <thead className="bg-slate-50/80 text-[9px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="sticky left-0 z-10 min-w-[250px] bg-slate-50 px-4 py-3 font-bold">
                  Permission
                </th>
                {roles.map((role) => (
                  <th
                    key={role.role}
                    className="min-w-[120px] px-4 py-3 text-center font-bold capitalize"
                  >
                    {role.role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialData.permissions.map((permission) => (
                <tr key={permission.key} className="hover:bg-slate-50">
                  <td className="sticky left-0 z-10 bg-white px-4 py-2.5">
                    <p className="font-semibold text-slate-800">
                      {permission.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[9px] text-slate-400">
                      {permission.key}
                    </p>
                  </td>
                  {roles.map((role) => (
                    <td key={role.role} className="px-4 py-2.5 text-center">
                      <Checkbox
                        aria-label={`${role.role} ${permission.label}`}
                        isSelected={Boolean(role.values[permission.key])}
                        onChange={(value) =>
                          toggle(role.role, permission.key, value)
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
                </tr>
              ))}
              <tr className="bg-slate-50/60">
                <td className="sticky left-0 z-10 bg-slate-50 px-4 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                  Save
                </td>
                {roles.map((role) => (
                  <td key={role.role} className="px-4 py-3 text-center">
                    <Button
                      variant="primary"
                      size="sm"
                      isPending={savingRole === role.role}
                      onClick={() => save(role.role)}
                    >
                      Save
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Admin has all permissions. Employee starts with operational access. User
        has no dashboard permissions until promoted. Changes apply immediately.
      </p>
    </div>
  );
}
