import { ORDER_STATUS_OPTIONS } from "@/lib/order-status";

export interface SidebarSublink {
  label: string;
  href: string;
  path: string;
  match?: Record<string, string>;
}

export const ORDER_SUBLINKS: SidebarSublink[] = [
  { label: "All Orders", href: "/orders", path: "/orders", match: { status: "any" } },
  { label: "Add Order", href: "/orders/add", path: "/orders/add" },
  ...ORDER_STATUS_OPTIONS.map((status) => ({
    label: status.label,
    href: `/orders?status=${status.value}`,
    path: "/orders",
    match: { status: status.value as string },
  })),
];

export const PRODUCT_SUBLINKS: SidebarSublink[] = [
  {
    label: "All Products",
    href: "/products",
    path: "/products",
    match: { stock: "all", type: "all" },
  },
  { label: "Add Product", href: "/products/add", path: "/products/add" },
  {
    label: "In Stock",
    href: "/products?stock=instock",
    path: "/products",
    match: { stock: "instock", type: "all" },
  },
  {
    label: "Low Stock",
    href: "/products?stock=low",
    path: "/products",
    match: { stock: "low", type: "all" },
  },
  {
    label: "Out of Stock",
    href: "/products?stock=outofstock",
    path: "/products",
    match: { stock: "outofstock", type: "all" },
  },
  {
    label: "Simple",
    href: "/products?type=simple",
    path: "/products",
    match: { stock: "all", type: "simple" },
  },
  {
    label: "Variable",
    href: "/products?type=variable",
    path: "/products",
    match: { stock: "all", type: "variable" },
  },
];

export const NAV_SUBLINKS: Record<string, SidebarSublink[]> = {
  orders: ORDER_SUBLINKS,
  products: PRODUCT_SUBLINKS,
};

export function isSublinkActive(
  sublink: SidebarSublink,
  pathname: string,
  searchParams: { get(name: string): string | null },
): boolean {
  if (pathname !== sublink.path) {
    return false;
  }

  if (!sublink.match) {
    return true;
  }

  return Object.entries(sublink.match).every(
    ([key, value]) => (searchParams.get(key) ?? value) === value,
  );
}
