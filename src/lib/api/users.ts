import { prisma } from "@/lib/prisma";
import type { ManagedUser } from "@/types";

export async function listManagedUsers(): Promise<ManagedUser[]> {
  const users = await prisma.user.findMany({
    orderBy: [{ createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      phone: true,
      department: true,
      designation: true,
      employeeCode: true,
      createdAt: true,
      lastLoginAt: true,
    },
  });

  return users.map((user) => ({
    ...user,
    createdAt: user.createdAt.toISOString(),
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
  }));
}
