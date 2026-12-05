"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/core/session";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/types";

const ASSIGNABLE_ROLES: UserRole[] = ["user", "employee"];

export async function updateUserRole(
  userId: string,
  role: UserRole,
): Promise<{ id: string; role: UserRole }> {
  const actor = await requireAuth("admin");

  if (userId === actor.id) {
    throw new Error("You cannot change your own role.");
  }

  if (!ASSIGNABLE_ROLES.includes(role)) {
    throw new Error("Only User and Employee roles can be assigned.");
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!target) {
    throw new Error("User not found.");
  }

  if (target.role === "admin") {
    throw new Error("Admin roles cannot be changed.");
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: { id: true, role: true },
  });

  revalidatePath("/employees");

  return { id: updated.id, role: updated.role as UserRole };
}
