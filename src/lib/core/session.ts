import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LEGACY_TO_KEY, PERMISSION_KEYS, resolvePermissionKey, withLegacyAliases } from "@/lib/permissions";

export const getUserSession = cache(async (requestHeaders?: Headers) => {
  const session = await auth.api.getSession({
    headers: requestHeaders ?? (await headers()),
  });

  return session?.user;
});

export const getToken = cache(async (): Promise<string | null> => {
  const token = await auth.api.getToken({
    headers: await headers(),
  });

  return token?.token ?? null;
});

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

// Per-user permissions. Users without rows fall back to their legacy role
// defaults until an admin saves the checklist.
export const getCurrentPermissions = cache(async () => {
  const user = await requireUser();

  const base: Record<string, boolean> = Object.fromEntries(
    PERMISSION_KEYS.map((key) => [key, false]),
  );

  const rows = await prisma.userPermission.findMany({
    where: { userId: user.id },
    select: { permission: true, allowed: true },
  });

  if (user.role === "admin") {
    for (const key of PERMISSION_KEYS) base[key] = true;
    // Admin-only pages still read these legacy UI keys.
    base["employees.view"] = true;
    base["employees.manage"] = true;
    base["settings.view"] = true;
  } else if (rows.length > 0) {
    for (const row of rows) {
      if (row.permission in base) base[row.permission] = row.allowed;
    }

    // New keys added after a user's checklist was saved fall back to the
    // legacy role defaults instead of silently becoming false.
    const missing = PERMISSION_KEYS.filter(
      (key) => !rows.some((row) => row.permission === key),
    );
    if (missing.length > 0) {
      const roleRow = await prisma.rolePermission
        .findUnique({ where: { role: user.role } })
        .catch(() => null);
      const legacy = (roleRow ?? {}) as unknown as Record<string, boolean>;
      for (const key of missing) {
        const sources = Object.entries(LEGACY_TO_KEY)
          .filter(([, target]) => target === key)
          .map(([source]) => source);
        base[key] = sources.some((source) => Boolean(legacy[source]));
      }
    }
  } else {
    const roleRow = await prisma.rolePermission
      .findUnique({ where: { role: user.role } })
      .catch(() => null);
    if (roleRow) {
      const legacy = roleRow as unknown as Record<string, boolean>;
      for (const [legacyKey, newKey] of Object.entries(LEGACY_TO_KEY)) {
        if (legacy[legacyKey]) base[newKey] = true;
      }
    }
  }

  return { user, permissions: withLegacyAliases(base) };
});

export async function requirePermission(permission: string) {
  const { user, permissions } = await getCurrentPermissions();

  if (!Boolean(permissions[resolvePermissionKey(permission)])) {
    redirect("/unauthorized");
  }

  return user;
}
