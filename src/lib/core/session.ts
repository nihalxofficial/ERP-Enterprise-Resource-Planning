import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ADMIN_PERMISSION_KEYS = [
  "viewDashboard",
  "viewOrders",
  "manageOrder",
  "bulkManage",
  "bulkDelete",
  "viewProducts",
  "manageProduct",
  "deleteProduct",
  "adjustStock",
  "returnStock",
  "manageVariations",
  "deleteVariation",
  "manageCategories",
  "deleteCategory",
  "viewCustomers",
  "viewCourier",
  "bookParcel",
  "resendParcel",
  "trackParcel",
  "manageReturns",
  "managePickups",
  "manageReminders",
  "scanReceive",
  "viewAccounts",
  "manageExpense",
  "deleteExpense",
  "viewReports",
  "manageEmployees",
  "managePermissions",
  "viewActivity",
  "manageBackup",
  "manageStore",
];

const ADMIN_PERMISSIONS = Object.fromEntries(
  ADMIN_PERMISSION_KEYS.map((key) => [key, true]),
) as Record<string, boolean>;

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

const ADMIN_ONLY_KEYS = [
  "manageEmployees",
  "managePermissions",
  "manageBackup",
  "manageStore",
];

export const getCurrentPermissions = cache(async () => {
  const user = await requireUser();

  if (user.role === "admin") {
    return { user, permissions: ADMIN_PERMISSIONS };
  }

  const row = await prisma.rolePermission.findUnique({
    where: { role: user.role },
  });

  const permissions = { ...((row ?? {}) as Record<string, unknown>) };
  for (const key of ADMIN_ONLY_KEYS) {
    delete permissions[key];
  }

  return { user, permissions };
});

export async function requirePermission(permission: string) {
  const { user, permissions } = await getCurrentPermissions();

  if (!Boolean(permissions[permission])) {
    redirect("/unauthorized");
  }

  return user;
}
