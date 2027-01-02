import { ORDER_STATUS_OPTIONS } from "@/lib/order-status";

export interface SidebarSublink {
  label: string;
  href: string;
  path: string;
  match?: Record<string, string>;
  permission?: string;
}

const ORDER_SUBLINKS: SidebarSublink[] = [
  {
    label: "All Orders",
    href: "/orders",
    path: "/orders",
    match: { status: "any" },
  },
  ...ORDER_STATUS_OPTIONS.map((status) => ({
    label: status.label,
    href: `/orders?status=${status.value}`,
    path: "/orders",
    match: { status: status.value as string },
  })),
];

const PRODUCT_SUBLINKS: SidebarSublink[] = [
  {
    label: "All Products",
    href: "/products",
    path: "/products",
    match: { stock: "all", type: "all" },
  },
  {
    label: "All Categories",
    href: "/products/categories",
    path: "/products/categories",
  },
  {
    label: "In Stock",
    href: "/products?stock=instock",
    path: "/products",
    match: { stock: "instock" },
  },
  {
    label: "Low Stock",
    href: "/products?stock=low",
    path: "/products",
    match: { stock: "low" },
  },
  {
    label: "Out of Stock",
    href: "/products?stock=outofstock",
    path: "/products",
    match: { stock: "outofstock" },
  },
];

const CUSTOMER_SUBLINKS: SidebarSublink[] = [
  {
    label: "All Customers",
    href: "/customers",
    path: "/customers",
    match: { filter: "all" },
  },
  {
    label: "Repeat Buyers",
    href: "/customers?filter=repeat",
    path: "/customers",
    match: { filter: "repeat" },
  },
  {
    label: "Cancellations",
    href: "/customers?filter=cancelled",
    path: "/customers",
    match: { filter: "cancelled" },
  },
  {
    label: "Single Order",
    href: "/customers?filter=single",
    path: "/customers",
    match: { filter: "single" },
  },
];

const COURIER_SUBLINKS: SidebarSublink[] = [
  { label: "All Bookings", href: "/courier", path: "/courier" },
  {
    label: "Add Booking",
    href: "/courier/add",
    path: "/courier/add",
    permission: "bookParcel",
  },
  { label: "Tracking", href: "/courier/tracking", path: "/courier/tracking" },
  {
    label: "Return Requests",
    href: "/courier/returns",
    path: "/courier/returns",
    permission: "manageReturns",
  },
  {
    label: "Pickup Request",
    href: "/courier/pickups",
    path: "/courier/pickups",
    permission: "managePickups",
  },
  {
    label: "Order Edit & Resend",
    href: "/courier/manage",
    path: "/courier/manage",
    permission: "resendParcel",
  },
  {
    label: "Reminders",
    href: "/courier/reminders",
    path: "/courier/reminders",
  },
  {
    label: "Barcode Scan",
    href: "/courier/scan",
    path: "/courier/scan",
    permission: "scanReceive",
  },
];

const ACCOUNTS_SUBLINKS: SidebarSublink[] = [
  { label: "Overview", href: "/accounts", path: "/accounts" },
  {
    label: "Settlements",
    href: "/accounts/settlements",
    path: "/accounts/settlements",
  },
  { label: "Expenses", href: "/accounts/expenses", path: "/accounts/expenses" },
];

const EMPLOYEE_SUBLINKS: SidebarSublink[] = [
  {
    label: "All Employees",
    href: "/employees",
    path: "/employees",
    permission: "manageEmployees",
  },
  {
    label: "Attendance",
    href: "/employees/attendance",
    path: "/employees/attendance",
  },
  {
    label: "Tasks",
    href: "/employees/tasks",
    path: "/employees/tasks",
  },
];

const SETTINGS_SUBLINKS: SidebarSublink[] = [
  {
    label: "General",
    href: "/settings/general",
    path: "/settings/general",
    permission: "managePermissions",
  },
  {
    label: "Permissions",
    href: "/settings/permissions",
    path: "/settings/permissions",
    permission: "managePermissions",
  },
  {
    label: "Activity",
    href: "/settings/activity",
    path: "/settings/activity",
    permission: "viewActivity",
  },
  {
    label: "Stores",
    href: "/settings/stores",
    path: "/settings/stores",
    permission: "manageStore",
  },
  {
    label: "Backup",
    href: "/settings/backup",
    path: "/settings/backup",
    permission: "manageBackup",
  },
  {
    label: "Password",
    href: "/settings/password",
    path: "/settings/password",
  },
];

export const NAV_SUBLINKS: Record<string, SidebarSublink[]> = {
  orders: ORDER_SUBLINKS,
  products: PRODUCT_SUBLINKS,
  customers: CUSTOMER_SUBLINKS,
  courier: COURIER_SUBLINKS,
  accounts: ACCOUNTS_SUBLINKS,
  employees: EMPLOYEE_SUBLINKS,
  settings: SETTINGS_SUBLINKS,
};

function byHref(
  links: SidebarSublink[],
  href: string,
): SidebarSublink | undefined {
  return links.find((link) => link.href === href);
}

export function getActiveOrderSublink(
  pathname: string,
  searchParams: { get(name: string): string | null },
): SidebarSublink | undefined {
  if (pathname.startsWith("/orders/")) {
    return byHref(ORDER_SUBLINKS, "/orders");
  }

  if (pathname !== "/orders") {
    return undefined;
  }

  const status = searchParams.get("status") ?? "any";

  return (
    byHref(
      ORDER_SUBLINKS,
      status === "any" ? "/orders" : `/orders?status=${status}`,
    ) ?? byHref(ORDER_SUBLINKS, "/orders")
  );
}

export function getActiveProductSublink(
  pathname: string,
  searchParams: { get(name: string): string | null },
): SidebarSublink | undefined {
  if (pathname.startsWith("/products/categories")) {
    return byHref(PRODUCT_SUBLINKS, "/products/categories");
  }

  if (pathname.startsWith("/products/")) {
    return byHref(PRODUCT_SUBLINKS, "/products");
  }

  if (pathname !== "/products") {
    return undefined;
  }

  const stock = searchParams.get("stock") ?? "all";

  if (["instock", "low", "outofstock"].includes(stock)) {
    return byHref(PRODUCT_SUBLINKS, `/products?stock=${stock}`);
  }

  return byHref(PRODUCT_SUBLINKS, "/products");
}

export function getActiveCustomerSublink(
  pathname: string,
  searchParams: { get(name: string): string | null },
): SidebarSublink | undefined {
  if (pathname.startsWith("/customers/")) {
    return byHref(CUSTOMER_SUBLINKS, "/customers");
  }

  if (pathname !== "/customers") {
    return undefined;
  }

  const filter = searchParams.get("filter") ?? "all";
  if (["repeat", "cancelled", "single"].includes(filter)) {
    return byHref(CUSTOMER_SUBLINKS, `/customers?filter=${filter}`);
  }

  return byHref(CUSTOMER_SUBLINKS, "/customers");
}

export function getActiveAccountSublink(
  pathname: string,
): SidebarSublink | undefined {
  if (pathname.startsWith("/accounts/settlements")) {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts/settlements");
  }
  if (pathname.startsWith("/accounts/expenses")) {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts/expenses");
  }
  if (pathname === "/accounts" || pathname.startsWith("/accounts/")) {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts");
  }
  return undefined;
}

export function getActiveCourierSublink(
  pathname: string,
): SidebarSublink | undefined {
  if (pathname.startsWith("/courier/add")) {
    return byHref(COURIER_SUBLINKS, "/courier/add");
  }
  if (pathname.startsWith("/courier/tracking")) {
    return byHref(COURIER_SUBLINKS, "/courier/tracking");
  }
  if (pathname.startsWith("/courier/returns")) {
    return byHref(COURIER_SUBLINKS, "/courier/returns");
  }
  if (pathname.startsWith("/courier/pickups")) {
    return byHref(COURIER_SUBLINKS, "/courier/pickups");
  }
  if (pathname.startsWith("/courier/manage")) {
    return byHref(COURIER_SUBLINKS, "/courier/manage");
  }
  if (pathname.startsWith("/courier/reminders")) {
    return byHref(COURIER_SUBLINKS, "/courier/reminders");
  }
  if (pathname.startsWith("/courier/scan")) {
    return byHref(COURIER_SUBLINKS, "/courier/scan");
  }
  if (pathname === "/courier" || pathname.startsWith("/courier/")) {
    return byHref(COURIER_SUBLINKS, "/courier");
  }
  return undefined;
}
export function getActiveEmployeeSublink(
  pathname: string,
): SidebarSublink | undefined {
  if (pathname.startsWith("/employees/attendance")) {
    return byHref(EMPLOYEE_SUBLINKS, "/employees/attendance");
  }
  if (pathname.startsWith("/employees/tasks")) {
    return byHref(EMPLOYEE_SUBLINKS, "/employees/tasks");
  }
  if (pathname === "/employees" || pathname.startsWith("/employees/")) {
    return byHref(EMPLOYEE_SUBLINKS, "/employees");
  }
  return undefined;
}

export function getActiveSettingsSublink(
  pathname: string,
): SidebarSublink | undefined {
  const exact = byHref(SETTINGS_SUBLINKS, pathname);
  if (exact) return exact;
  return SETTINGS_SUBLINKS.find((link) => pathname.startsWith(`${link.path}/`));
}
