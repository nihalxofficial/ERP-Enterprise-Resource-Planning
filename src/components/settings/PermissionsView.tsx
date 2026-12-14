"use client";

import { useMemo, useState } from "react";
import { Checkbox, Chip } from "@heroui/react";
import { Save, ShieldCheck, UserCog } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { updateUserPermissions } from "@/lib/action/permissions";
import { getErrorMessage } from "@/lib/core/errors";
import type { PermissionsData } from "@/types";

export default function PermissionsView({
  initialData,
}: {
  initialData: PermissionsData;
}) {
  const [users, setUsers] = useState(initialData.users);
  const [selectedId, setSelectedId] = useState(
    initialData.users[0]?.id ?? "",
  );
  const [saving, setSaving] = useState(false);

  const selected = useMemo(
    () => users.find((user) => user.id === selectedId) ?? null,
    [users, selectedId],
  );
  const isAdmin = selected?.role === "admin";

  const toggle = (key: string, value: boolean) => {
    if (!selected || isAdmin) return;
    setUsers((current) =>
      current.map((user) =>
        user.id === selected.id
          ? { ...user, values: { ...user.values, [key]: value } }
          : user,
      ),
    );
  };

  const toggleStore = (storeId: number, value: boolean) => {
    if (!selected || isAdmin) return;
    setUsers((current) =>
      current.map((user) =>
        user.id === selected.id
          ? {
              ...user,
              storeIds: value
                ? Array.from(new Set([...user.storeIds, storeId]))
                : user.storeIds.filter((id) => id !== storeId),
            }
          : user,
      ),
    );
  };

  const save = async () => {
    if (!selected || isAdmin) return;
    setSaving(true);
    try {
      await updateUserPermissions(
        selected.id,
        selected.values,
        selected.storeIds,
      );
      toast.success(`Permissions saved for ${selected.name}.`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Permissions could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-600" />
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            User permissions
          </h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Pick a user, tick the permissions they should have, then save. Missing
          permissions block both pages and API calls.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Users ({users.length})
            </p>
          </div>
          <div className="max-h-[520px] overflow-y-auto">
            {users.map((user) => {
              const active = user.id === selectedId;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => setSelectedId(user.id)}
                  className={`flex w-full cursor-pointer items-start gap-2 border-b border-slate-100 px-4 py-3 text-left last:border-0 ${
                    active ? "bg-indigo-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <UserCog className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold text-slate-800">
                      {user.name}
                    </span>
                    <span className="block truncate text-[10px] text-slate-400">
                      {user.email}
                    </span>
                    <span className="mt-1 flex items-center gap-1">
                      <Chip size="sm" variant="soft">
                        <Chip.Label>{user.role}</Chip.Label>
                      </Chip>
                      {user.status !== "active" && (
                        <Chip size="sm" variant="soft" color="danger">
                          <Chip.Label>{user.status}</Chip.Label>
                        </Chip>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
            {users.length === 0 && (
              <p className="px-4 py-8 text-center text-xs text-slate-500">
                No users found.
              </p>
            )}
          </div>
        </div>

        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5">
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {selected.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {selected.email} · {selected.role}
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  isPending={saving}
                  disabled={Boolean(isAdmin)}
                  onClick={save}
                >
                  {!isAdmin && <Save />}
                  {isAdmin ? "Admin has full access" : "Save permissions"}
                </Button>
              </div>

              <div className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                {initialData.permissions.map((permission) => (
                  <label
                    key={permission.key}
                    className="flex items-start justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50"
                  >
                    <span className="min-w-0 text-[12px] text-slate-700">
                      <span className="block">
                        {permission.label}
                        <span className="ml-1 font-mono text-[9px] text-slate-400">
                          {permission.key}
                        </span>
                      </span>
                      {permission.description && (
                        <span className="mt-0.5 block text-[10px] leading-4 text-slate-400">
                          {permission.description}
                        </span>
                      )}
                    </span>
                    <Checkbox
                      aria-label={`${permission.label} for ${selected.name}`}
                      isSelected={isAdmin || Boolean(selected.values[permission.key])}
                      isDisabled={Boolean(isAdmin)}
                      onChange={(value) => toggle(permission.key, value)}
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                  </label>
                ))}
              </div>

              {initialData.stores.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Store access
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {initialData.stores.map((store) => (
                      <label
                        key={store.id}
                        className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50"
                      >
                        <span className="text-[12px] text-slate-700">
                          {store.name}
                        </span>
                        <Checkbox
                          aria-label={`Access to ${store.name}`}
                          isSelected={isAdmin || selected.storeIds.includes(store.id)}
                          isDisabled={Boolean(isAdmin)}
                          onChange={(value) => toggleStore(store.id, value)}
                        >
                          <Checkbox.Content>
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                          </Checkbox.Content>
                        </Checkbox>
                      </label>
                    ))}
                  </div>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Only ticked stores appear in the store selector; the API
                    refuses the others.
                  </p>
                </div>
              )}
            </>
          ) : (
            <p className="py-8 text-center text-xs text-slate-500">
              Select a user to manage permissions.
            </p>
          )}
        </div>
      </div>

      <p className="text-[11px] text-slate-500">
        Permissions are per user. Admin always has full access: its checkboxes
        are locked on and cannot be saved as disabled. Employees start from the
        previous employee access and follow their saved checklist.
      </p>
    </div>
  );
}
