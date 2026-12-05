import type { ReactNode } from "react";
import { connection } from "next/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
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

  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      permissions={permissions}
    >
      {children}
    </DashboardShell>
  );
}