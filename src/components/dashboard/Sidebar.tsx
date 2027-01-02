"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  BellRing,
  Boxes,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  DatabaseBackup,
  FolderTree,
  History,
  KeyRound,
  Landmark,
  LayoutDashboard,
  List,
  ListTodo,
  Loader,
  MapPin,
  Package,
  PackageCheck,
  PackagePlus,
  PackageX,
  PauseCircle,
  PencilLine,
  PieChart,
  PlusCircle,
  Receipt,
  Repeat,
  RotateCcw,
  ScanBarcode,
  Settings,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  Truck,
  User,
  UserCog,
  Users,
  UserX,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import SiteLogo from "@/components/ui/SiteLogo";
import {
  getActiveAccountSublink,
  getActiveCourierSublink,
  getActiveCustomerSublink,
  getActiveEmployeeSublink,
  getActiveOrderSublink,
  getActiveProductSublink,
  getActiveSettingsSublink,
  NAV_SUBLINKS,
} from "@/lib/sidebar-sublinks";
import { NavItem } from "@/types";

const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard" },
  { id: "orders", label: "Orders", href: "/orders" },
  { id: "products", label: "Inventory", href: "/products" },
  { id: "customers", label: "Customers", href: "/customers" },
  { id: "courier", label: "Courier", href: "/courier" },
  { id: "accounts", label: "Accounts", href: "/accounts" },
  { id: "reports", label: "Reports", href: "/reports" },
  { id: "employees", label: "Employees", href: "/employees" },
  { id: "settings", label: "Settings", href: "/settings" },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  permissions: Record<string, unknown>;
  appName?: string;
  slogan?: string;
  logoUrl?: string;
}

const NAV_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  orders: ShoppingCart,
  products: Boxes,
  customers: Users,
  courier: Truck,
  accounts: Wallet,
  reports: BarChart3,
  employees: UserCog,
  settings: Settings,
};

const SUBLINK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  // Orders
  "/orders": List,
  "/orders?status=pending": Clock,
  "/orders?status=processing": Loader,
  "/orders?status=on-hold": PauseCircle,
  "/orders?status=completed": CheckCircle2,
  "/orders?status=cancelled": XCircle,
  "/orders?status=refunded": RotateCcw,
  "/orders?status=failed": AlertCircle,
  // Products
  "/products": Package,
  "/products/categories": FolderTree,
  "/products?stock=instock": PackageCheck,
  "/products?stock=low": AlertTriangle,
  "/products?stock=outofstock": PackageX,
  // Customers
  "/customers": Users,
  "/customers?filter=repeat": Repeat,
  "/customers?filter=cancelled": UserX,
  "/customers?filter=single": User,
  // Courier
  "/courier": ClipboardList,
  "/courier/add": PlusCircle,
  "/courier/tracking": MapPin,
  "/courier/returns": RotateCcw,
  "/courier/pickups": PackagePlus,
  "/courier/manage": PencilLine,
  "/courier/reminders": BellRing,
  "/courier/scan": ScanBarcode,
  // Accounts
  "/accounts": PieChart,
  "/accounts/settlements": Landmark,
  "/accounts/expenses": Receipt,
  // Employees
  "/employees": Users,
  "/employees/attendance": CalendarCheck2,
  "/employees/tasks": ListTodo,
  // Settings
  "/settings/general": SlidersHorizontal,
  "/settings/permissions": ShieldCheck,
  "/settings/activity": History,
  "/settings/stores": Store,
  "/settings/backup": DatabaseBackup,
  "/settings/password": KeyRound,
};

const NAV_ITEM_MAP = new Map(SIDEBAR_NAV_ITEMS.map((item) => [item.id, item]));

// A section is visible when the user has any of its gating permissions.
const NAV_PERMISSIONS: Record<string, string[]> = {
  orders: ["viewOrders"],
  products: ["viewProducts"],
  customers: ["viewCustomers"],
  courier: [
    "courier.view",
    "courier.book",
    "courier.resend",
    "courier.scan",
    "courier.pickup",
  ],
  accounts: ["viewAccounts"],
  reports: ["viewReports"],
};

const NAV_GROUPS: { label: string; ids: string[] }[] = [
  { label: "Overview", ids: ["dashboard"] },
  {
    label: "Commerce",
    ids: ["orders", "products", "customers", "courier"],
  },
  {
    label: "Finance",
    ids: ["accounts", "reports"],
  },
  {
    label: "Workspace",
    ids: ["employees", "settings"],
  },
];

export default function Sidebar({
  isOpen,
  onClose,
  permissions,
  appName = "ERP",
  slogan = "Operations Suite",
  logoUrl = "",
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const activeOrderSublink = getActiveOrderSublink(pathname, searchParams);
  const activeProductSublink = getActiveProductSublink(pathname, searchParams);
  const activeCustomerSublink = getActiveCustomerSublink(pathname, searchParams);
  const activeCourierSublink = getActiveCourierSublink(pathname);
  const activeAccountSublink = getActiveAccountSublink(pathname);
  const activeEmployeeSublink = getActiveEmployeeSublink(pathname);
  const activeSettingsSublink = getActiveSettingsSublink(pathname);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col overflow-hidden border-r border-slate-200/70 bg-white/85 shadow-[0_20px_50px_-32px_rgba(15,23,42,0.35)] backdrop-blur-xl transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none lg:sticky lg:top-0 lg:h-screen ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3"
            aria-label="Go to main page"
          >
            <SiteLogo appName={appName} logoUrl={logoUrl} size={40} />
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                {appName}
              </p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {slogan}
              </p>
            </div>
          </Link>
          <div className="lg:hidden">
            <Button
              isIconOnly
              variant="tertiary"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X />
            </Button>
          </div>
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

                    const required = NAV_PERMISSIONS[item.id];
                    if (
                      required &&
                      !required.some((key) => Boolean(permissions[key]))
                    ) {
                      return null;
                    }

                    const isActive =
                      item.href !== "#" &&
                      (pathname === item.href ||
                        pathname.startsWith(`${item.href}/`));
                    const itemHref =
                      item.id === "employees" &&
                      !Boolean(permissions.manageEmployees)
                        ? "/employees/attendance"
                        : item.href;
                    const Icon = NAV_ICONS[item.id] ?? Settings;
                    const activeSublink =
                      item.id === "orders"
                        ? activeOrderSublink
                        : item.id === "products"
                          ? activeProductSublink
                          : item.id === "customers"
                            ? activeCustomerSublink
                            : item.id === "courier"
                              ? activeCourierSublink
                              : item.id === "accounts"
                                ? activeAccountSublink
                                : item.id === "employees"
                                  ? activeEmployeeSublink
                                  : item.id === "settings"
                                    ? activeSettingsSublink
                                    : undefined;

                    const hasSublinks = Boolean(NAV_SUBLINKS[item.id]);
                    const showSublinks =
                      hasSublinks && isActive && !collapsedIds[item.id];

                    return (
                      <Fragment key={item.id}>
                        <Link
                          href={itemHref}
                          onClick={(event) => {
                            if (isActive && hasSublinks) {
                              event.preventDefault();
                              setCollapsedIds((current) => ({
                                ...current,
                                [item.id]: !current[item.id],
                              }));
                              return;
                            }
                            setCollapsedIds((current) => ({
                              ...current,
                              [item.id]: false,
                            }));
                            onClose();
                          }}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium ${
                            isActive
                              ? "bg-white text-indigo-700 shadow-[0_10px_24px_-18px_rgba(67,56,202,0.55)] ring-1 ring-indigo-100"
                              : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              isActive
                                ? "bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-md shadow-indigo-600/20"
                                : "bg-slate-100/80 text-slate-500"
                            }`}
                          >
                            <Icon className="h-[17px] w-[17px]" />
                          </span>
                          <span className="truncate">{item.label}</span>
                          {isActive && (
                            <ChevronRight
                              className={`ml-auto h-3.5 w-3.5 shrink-0 text-indigo-600 transition-transform duration-300 ${
                                showSublinks ? "rotate-90" : ""
                              }`}
                            />
                          )}
                        </Link>

                        {hasSublinks && (
                          <div
                            aria-hidden={!showSublinks}
                            className={`grid transition-all duration-300 ease-out ${
                              showSublinks
                                ? "grid-rows-[1fr] opacity-100"
                                : "grid-rows-[0fr] opacity-0"
                            }`}
                          >
                            <div className="overflow-hidden">
                              <div className="ml-6 mt-2 space-y-0.5 border-l border-slate-200 pl-3">
                                {NAV_SUBLINKS[item.id].map((sublink) => {
                                  if (
                                    sublink.permission &&
                                    !Boolean(permissions[sublink.permission])
                                  ) {
                                    return null;
                                  }
                                  const isSubActive =
                                    activeSublink?.href === sublink.href;
                                  const SubIcon =
                                    SUBLINK_ICONS[sublink.href] ?? ChevronRight;

                                  return (
                                    <Link
                                      key={sublink.href}
                                      href={sublink.href}
                                      onClick={onClose}
                                      aria-current={isSubActive ? "page" : undefined}
                                      className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] transition-colors ${
                                        isSubActive
                                          ? "bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-indigo-100"
                                          : "font-medium text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                                      }`}
                                    >
                                      <SubIcon
                                        className={`h-3.5 w-3.5 shrink-0 ${
                                          isSubActive
                                            ? "text-indigo-600"
                                            : "text-slate-400"
                                        }`}
                                      />
                                      <span className="truncate">
                                        {sublink.label}
                                      </span>
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}
                      </Fragment>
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
