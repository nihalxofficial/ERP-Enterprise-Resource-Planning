import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getUserSession(requestHeaders?: Headers) {
  const session = await auth.api.getSession({
    headers: requestHeaders ?? (await headers()),
  });

  return session?.user;
}

export async function getToken(): Promise<string | null> {
  const token = await auth.api.getToken({
    headers: await headers(),
  });

  return token?.token ?? null;
}

async function requireUser() {
  const user = await getUserSession();

  if (!user) {
    redirect("/auth/login");
  }

  return user;
}

export async function requireAuth(...roles: string[]) {
  const user = await requireUser();

  if (roles.length > 0 && !roles.includes(user.role)) {
    redirect("/unauthorized");
  }

  return user;
}

export async function requireRole(role: string) {
  return requireAuth(role);
}

export async function getCurrentPermissions() {
  const user = await requireUser();
  const row = await prisma.rolePermission.findUnique({
    where: { role: user.role },
  });
  return {
    user,
    permissions: (row ?? {}) as unknown as Record<string, unknown>,
  };
}

export async function requirePermission(permission: string) {
  const { user, permissions } = await getCurrentPermissions();

  if (!Boolean(permissions[permission])) {
    redirect("/unauthorized");
  }

  return user;
}