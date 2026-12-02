"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BellRing,
  Boxes,
  ChevronRight,
  LayoutDashboard,
  RefreshCw,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { NavItem } from "@/types";

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard" },
  { id: "woocommerce", label: "WooCommerce", href: "#" },
  { id: "orders", label: "Orders", href: "/orders" },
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
  const pathname = usePathname();

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-900/40 lg:hidden ${
          isOpen ? "block" : "hidden"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <LayoutDashboard className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">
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
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="sidebar-scroll flex-1 overflow-y-auto px-3 py-5"
          aria-label="Sidebar Navigation"
        >
          <div className="space-y-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.ids.map((id) => {
                    const item = NAV_ITEM_MAP.get(id);
                    if (!item) return null;

                    const isActive =
                      item.href !== "#" &&
                      (pathname === item.href ||
                        pathname.startsWith(`${item.href}/`));
                    const Icon = NAV_ICONS[item.id] ?? Settings;

                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={onClose}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isActive
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Icon className="h-[17px] w-[17px]" />
                        </span>
                        <span className="truncate">{item.label}</span>
                        {isActive && (
                          <ChevronRight className="ml-auto h-3.5 w-3.5 shrink-0 text-indigo-600" />
                        )}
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
