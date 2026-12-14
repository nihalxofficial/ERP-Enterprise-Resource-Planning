"use server";

import { revalidatePath } from "next/cache";
import { createSafeError } from "@/lib/core/errors";
import { backendMutation } from "@/lib/core/server";
import { requireAuth } from "@/lib/core/session";
import type { UserRole } from "@/types";

const ASSIGNABLE_ROLES: UserRole[] = ["user", "employee"];

export async function updateUserRole(
  userId: string,
  role: UserRole,
): Promise<{ id: string; role: UserRole }> {
  const actor = await requireAuth("admin");

  if (userId === actor.id) {
    throw createSafeError("You cannot change your own role.");
  }

  if (!ASSIGNABLE_ROLES.includes(role)) {
    throw createSafeError("Only User and Employee roles can be assigned.");
  }

  const updated = await backendMutation<{ id: string; role: UserRole }>(
    `/users/${encodeURIComponent(userId)}/role`,
    { role },
    "PATCH",
  );

  revalidatePath("/employees");

  return updated;
}

export async function deleteEmployeeAccount(userId: string): Promise<{ id: string }> {
  const actor = await requireAuth("admin");

  if (userId === actor.id) {
    throw createSafeError("You cannot delete your own account.");
  }

  const deleted = await backendMutation<{ id: string }>(
    `/users/${encodeURIComponent(userId)}`,
    {},
    "DELETE",
  );

  revalidatePath("/employees");
  return deleted;
}

export async function updateMyProfile(input: {
  name?: string;
  phone?: string;
  department?: string;
  designation?: string;
}) {
  await requireAuth("admin", "employee");
  return backendMutation("/users/me", input, "PATCH");
}
