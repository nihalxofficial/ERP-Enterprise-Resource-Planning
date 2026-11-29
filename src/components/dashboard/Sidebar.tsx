"use client";

import Link from "next/link";
import {
  BarChart3,
  BellRing,
  Boxes,
  ChevronRight,
  LayoutDashboard,
  RefreshCw,
  Settings,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { NavItem } from "@/types";

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", active: true },
  { id: "woocommerce", label: "WooCommerce", href: "#" },
  { id: "orders", label: "Orders", href: "#" },
  { id: "steadfast", label: "Steadfast", href: "#" },
  { id: "customers", label: "Customers", href: "#" },
  { id: "inventory", label: "Inventory", href: "#" },
  { id: "accounts", label: "Accounts", href: "#" },
  { id: "employees", label: "Employees", href: "#" },
  { id: "reports", label: "Reports", href: "#" },
  { id: "automation", label: "Automation", href: "#" },
  { id: "notifications", label: "Notifications", href: "#" },
  { id: "settings", label: "Settings", href: "#" },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  woocommerce: Store,
  orders: ShoppingCart,
  steadfast: Truck,
  customers: Users,
  inventory: Boxes,
  accounts: Wallet,
  employees: UserCog,
  reports: BarChart3,
  automation: RefreshCw,
  notifications: BellRing,
  settings: Settings,
};

const NAV_ITEM_MAP = new Map(SIDEBAR_NAV_ITEMS.map((item) => [item.id, item]));

const NAV_GROUPS: { label: string; ids: string[] }[] = [
  { label: "Overview", ids: ["dashboard"] },
  {
    label: "Commerce",
    ids: ["woocommerce", "orders", "steadfast", "customers", "inventory"],
  },
  {
    label: "Workspace",
    ids: [
      "accounts",
      "employees",
      "reports",
      "automation",
      "notifications",
      "settings",
    ],
  },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col overflow-hidden border-r border-white/[0.06] bg-[#080c1a] transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(99,102,241,0.22),transparent_45%),radial-gradient(circle_at_85%_100%,rgba(168,85,247,0.16),transparent_45%)]" />
        <div className="sidebar-grid pointer-events-none absolute inset-0 opacity-[0.04]" />

        <div className="relative flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] px-4">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="group flex items-center gap-3"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-950/60 ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105">
              <Sparkles className="h-4 w-4" />
              <span className="absolute -inset-1 -z-10 rounded-2xl bg-indigo-500/30 blur-md" />
            </div>
            <div>
              <p className="bg-gradient-to-r from-white via-indigo-100 to-violet-200 bg-clip-text text-sm font-bold tracking-tight text-transparent">
                Commerce ERP
              </p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Operations Suite
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="sidebar-scroll relative flex-1 overflow-y-auto px-3 py-5"
          aria-label="Sidebar Navigation"
        >
          <div className="space-y-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-600">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.ids.map((id) => {
                    const item = NAV_ITEM_MAP.get(id);
                    if (!item) return null;

                    const isActive = Boolean(item.active);
                    const Icon = NAV_ICONS[item.id] ?? Settings;

                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={onClose}
                        className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-gradient-to-r from-indigo-500/95 via-violet-500/85 to-fuchsia-500/70 text-white shadow-[0_10px_28px_-12px_rgba(99,102,241,0.9)] ring-1 ring-white/15"
                            : "text-slate-400 hover:bg-white/[0.055] hover:text-slate-100"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute -left-3 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.9)]" />
                        )}
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 ${
                            isActive
                              ? "bg-white/15 text-white ring-1 ring-white/20"
                              : "bg-white/[0.04] text-slate-400 group-hover:bg-white/10 group-hover:text-indigo-200"
                          }`}
                        >
                          <Icon className="h-[17px] w-[17px] transition-transform duration-200 group-hover:scale-110" />
                        </span>
                        <span className="truncate">{item.label}</span>
                        <ChevronRight
                          className={`ml-auto h-3.5 w-3.5 shrink-0 transition-all duration-200 ${
                            isActive
                              ? "text-white/70"
                              : "text-slate-600 opacity-0 group-hover:translate-x-0.5 group-hover:opacity-100"
                          }`}
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </nav>
      </aside>
    </>
  );
}
