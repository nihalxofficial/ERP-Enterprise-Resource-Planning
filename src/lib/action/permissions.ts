"use server";

import { backendMutation } from "@/lib/core/server";
import type { RolePermissionRow } from "@/types";

export async function updateRolePermissions(
  role: string,
  values: Record<string, boolean>,
): Promise<RolePermissionRow> {
  return backendMutation<RolePermissionRow>(
    `/permissions/${role}`,
    { values },
    "PUT",
  );
}