"use client";

import { Suspense, useState } from "react";
import type { ReactNode } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import Navbar from "@/components/dashboard/Navbar";
import { PermissionsProvider } from "@/components/providers/PermissionsProvider";
import type { WooStoreOption } from "@/lib/api/stores";

export interface DashboardUser {
  name: string;
  email: string;
  role: string;
}

export default function DashboardShell({
  children,
  user,
  permissions,
  wooStores = [],
  wooStoreId = null,
  appName = "ERP",
  slogan = "Operations Suite",
  logoUrl = "",
}: {
  children: ReactNode;
  user: DashboardUser;
  permissions: Record<string, unknown>;
  wooStores?: WooStoreOption[];
  wooStoreId?: number | null;
  appName?: string;
  slogan?: string;
  logoUrl?: string;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="shell-gradient flex min-h-screen text-slate-900">
      <Suspense fallback={null}>
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          permissions={permissions}
          appName={appName}
          slogan={slogan}
          logoUrl={logoUrl}
        />
      </Suspense>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Navbar
          user={user}
          permissions={permissions}
          wooStores={wooStores}
          wooStoreId={wooStoreId}
          appName={appName}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="relative flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
          <PermissionsProvider permissions={permissions}>
            {children}
          </PermissionsProvider>
        </main>
      </div>
    </div>
  );
}