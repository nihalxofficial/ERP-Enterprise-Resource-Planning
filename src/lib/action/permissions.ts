"use server";

import { backendMutation } from "@/lib/core/server";
import type { UserPermissionUpdateResult } from "@/types";

export async function updateUserPermissions(
  userId: string,
  values: Record<string, boolean>,
  storeIds: number[] = [],
): Promise<UserPermissionUpdateResult> {
  return backendMutation<UserPermissionUpdateResult>(
    `/permissions/users/${userId}`,
    { values, storeIds },
    "PUT",
  );
}
