import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SignOutButton from "@/components/auth/SignOutButton";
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

  // Employees without any store permission cannot use the dashboard.
  if (user.role !== "admin" && wooStores.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center soft-card">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            No store access
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Your account does not have permission for any WooCommerce store yet.
            Ask an admin to grant store access in{" "}
            <span className="font-semibold text-slate-700">
              Settings → User permissions
            </span>{" "}
            → Store access.
          </p>
          <div className="mt-5 flex justify-center">
            <SignOutButton />
          </div>
        </div>
      </div>
    );
  }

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
