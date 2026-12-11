import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getWooOptions } from "@/lib/api/stores";
import {
  getCurrentPermissions,
  requireAuth,
  requirePermission,
} from "@/lib/core/session";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const user = await requireAuth("admin", "employee");
  await requirePermission("viewDashboard");
  const { permissions } = await getCurrentPermissions();

  const wooStores = await getWooOptions().catch(() => []);
  const jar = await cookies();
  const cookieId = Number(jar.get("woo_store")?.value);
  const wooStoreId = wooStores.some((store) => store.id === cookieId)
    ? cookieId
    : (wooStores[0]?.id ?? null);

  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      permissions={permissions}
      wooStores={wooStores}
      wooStoreId={wooStoreId}
    >
      {children}
    </DashboardShell>
  );
}
