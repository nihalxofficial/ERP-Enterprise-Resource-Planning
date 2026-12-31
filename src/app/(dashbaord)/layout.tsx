import type { ReactNode } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
import SignOutButton from "@/components/auth/SignOutButton";
import AccountSuspended from "@/components/auth/AccountSuspended";
import SoftPage from "@/components/ui/SoftPage";
import { ArrowLeft, Sparkles, Store } from "lucide-react";
import { getWooOptions } from "@/lib/api/stores";
import { getAppSettings } from "@/lib/settings/app-settings";
import {
  getCurrentPermissions,
  requireAuth,
} from "@/lib/core/session";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const user = await requireAuth("admin", "employee");

  if (user.status !== "active") {
    return <AccountSuspended name={user.name} email={user.email} />;
  }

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
      <SoftPage>
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="soft-panel-lg w-full max-w-lg rounded-[2rem] p-8 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-[0_18px_36px_-18px_rgba(79,70,229,0.7)]">
              <Store className="h-7 w-7" />
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/80 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-indigo-600">
              <Sparkles className="h-3 w-3" />
              No store access
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
              No store access
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Your account doesn&apos;t have permission for any WooCommerce store
              yet. Ask an admin to grant store access in{" "}
              <span className="font-semibold text-slate-700">
                Settings → User permissions
              </span>{" "}
              → Store access.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-xs font-bold text-white shadow-[0_16px_34px_-18px_rgba(79,70,229,0.8)] hover:from-indigo-700 hover:to-violet-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back home
              </Link>
              <SignOutButton />
            </div>
          </div>
        </div>
      </SoftPage>
    );
  }

  const appSettings = await getAppSettings();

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
      appName={appSettings.appName}
      slogan={appSettings.slogan}
      logoUrl={appSettings.logoUrl}
    >
      {children}
    </DashboardShell>
  );
}
