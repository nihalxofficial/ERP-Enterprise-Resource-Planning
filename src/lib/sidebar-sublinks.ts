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
  { label: "Add Order", href: "/orders/add", path: "/orders/add" },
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
  { label: "Add Product", href: "/products/add", path: "/products/add" },
  {
    label: "All Categories",
    href: "/products/categories",
    path: "/products/categories",
  },
  {
    label: "Add Category",
    href: "/products/categories/add",
    path: "/products/categories/add",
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
  {
    label: "Return Restock",
    href: "/products/returns",
    path: "/products/returns",
  },
  {
    label: "Stock History",
    href: "/products/stock-history",
    path: "/products/stock-history",
  },
  {
    label: "Low Stock Alerts",
    href: "/products/low-stock",
    path: "/products/low-stock",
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
  { label: "Add Booking", href: "/courier/add", path: "/courier/add" },
  { label: "Tracking", href: "/courier/tracking", path: "/courier/tracking" },
  {
    label: "Return Requests",
    href: "/courier/returns",
    path: "/courier/returns",
  },
  {
    label: "Pickup Request",
    href: "/courier/pickups",
    path: "/courier/pickups",
  },
  {
    label: "Order Edit & Resend",
    href: "/courier/manage",
    path: "/courier/manage",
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
  },
  {
    label: "Operations & Logs",
    href: "/courier/operations",
    path: "/courier/operations",
  },
];

const ACCOUNTS_SUBLINKS: SidebarSublink[] = [
  { label: "Overview", href: "/accounts", path: "/accounts" },
  { label: "Revenue", href: "/accounts/revenue", path: "/accounts/revenue" },
  { label: "Profit", href: "/accounts/profit", path: "/accounts/profit" },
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
    permission: "viewDashboard",
  },
  {
    label: "Tasks",
    href: "/employees/tasks",
    path: "/employees/tasks",
    permission: "viewDashboard",
  },
];

const SETTINGS_SUBLINKS: SidebarSublink[] = [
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
  if (pathname === "/orders/add") {
    return byHref(ORDER_SUBLINKS, "/orders/add");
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
  if (pathname === "/products/add") {
    return byHref(PRODUCT_SUBLINKS, "/products/add");
  }

  if (pathname === "/products/categories") {
    return byHref(PRODUCT_SUBLINKS, "/products/categories");
  }

  if (pathname === "/products/categories/add") {
    return byHref(PRODUCT_SUBLINKS, "/products/categories/add");
  }

  if (pathname === "/products/returns") {
    return byHref(PRODUCT_SUBLINKS, "/products/returns");
  }

  if (pathname === "/products/stock-history") {
    return byHref(PRODUCT_SUBLINKS, "/products/stock-history");
  }

  if (pathname === "/products/low-stock") {
    return byHref(PRODUCT_SUBLINKS, "/products/low-stock");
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
  if (pathname === "/accounts/revenue") {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts/revenue");
  }
  if (pathname === "/accounts/profit") {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts/profit");
  }
  if (pathname === "/accounts/settlements") {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts/settlements");
  }
  if (pathname === "/accounts/expenses") {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts/expenses");
  }
  if (pathname === "/accounts") {
    return byHref(ACCOUNTS_SUBLINKS, "/accounts");
  }
  return undefined;
}

export function getActiveCourierSublink(
  pathname: string,
): SidebarSublink | undefined {
  if (pathname === "/courier/add") {
    return byHref(COURIER_SUBLINKS, "/courier/add");
  }
  if (pathname === "/courier/tracking") {
    return byHref(COURIER_SUBLINKS, "/courier/tracking");
  }
  if (pathname === "/courier/returns") {
    return byHref(COURIER_SUBLINKS, "/courier/returns");
  }
  if (pathname === "/courier/pickups") {
    return byHref(COURIER_SUBLINKS, "/courier/pickups");
  }
  if (pathname === "/courier/manage") {
    return byHref(COURIER_SUBLINKS, "/courier/manage");
  }
  if (pathname === "/courier/reminders") {
    return byHref(COURIER_SUBLINKS, "/courier/reminders");
  }
  if (pathname === "/courier/scan") {
    return byHref(COURIER_SUBLINKS, "/courier/scan");
  }
  if (pathname === "/courier/operations") {
    return byHref(COURIER_SUBLINKS, "/courier/operations");
  }
  if (pathname === "/courier") {
    return byHref(COURIER_SUBLINKS, "/courier");
  }
  return undefined;
}
export function getActiveEmployeeSublink(
  pathname: string,
): SidebarSublink | undefined {
  return byHref(EMPLOYEE_SUBLINKS, pathname);
}

export function getActiveSettingsSublink(
  pathname: string,
): SidebarSublink | undefined {
  return byHref(SETTINGS_SUBLINKS, pathname);
}
