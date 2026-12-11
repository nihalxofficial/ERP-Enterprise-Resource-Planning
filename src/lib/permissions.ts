// Per-user permission keys (Phase 1). Mirrors the backend definition.
export const PERMISSION_KEYS = [
  "orders.view",
  "orders.edit",
  "orders.book",
  "courier.view",
  "courier.book",
  "courier.resend",
  "products.view",
  "products.edit",
  "accounts.view",
  "accounts.edit",
  "employees.view",
  "employees.manage",
  "settings.view",
  "stores.manage",
  "backup.manage",
  "reports.view",
  "notifications.view",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

// Legacy page/route keys mapped onto the new keys.
export const LEGACY_TO_KEY: Record<string, string> = {
  viewDashboard: "orders.view",
  viewOrders: "orders.view",
  manageOrder: "orders.edit",
  bulkManage: "orders.edit",
  bulkDelete: "orders.edit",
  viewProducts: "products.view",
  manageProduct: "products.edit",
  deleteProduct: "products.edit",
  adjustStock: "products.edit",
  returnStock: "products.edit",
  manageVariations: "products.edit",
  deleteVariation: "products.edit",
  manageCategories: "products.edit",
  deleteCategory: "products.edit",
  viewCustomers: "orders.view",
  viewCourier: "courier.view",
  bookParcel: "courier.book",
  resendParcel: "courier.resend",
  trackParcel: "courier.view",
  manageReturns: "courier.view",
  managePickups: "courier.view",
  manageReminders: "courier.view",
  scanReceive: "courier.view",
  viewAccounts: "accounts.view",
  manageExpense: "accounts.edit",
  deleteExpense: "accounts.edit",
  viewReports: "reports.view",
  manageEmployees: "employees.manage",
  managePermissions: "settings.view",
  viewActivity: "settings.view",
  manageBackup: "backup.manage",
  manageStore: "stores.manage",
};

export function resolvePermissionKey(key: string): string {
  if ((PERMISSION_KEYS as readonly string[]).includes(key)) return key;
  return LEGACY_TO_KEY[key] ?? key;
}

// Expand a new-key map with legacy aliases so existing UI checks keep working.
export function withLegacyAliases(
  values: Record<string, boolean>,
): Record<string, boolean> {
  const out = { ...values };
  for (const [legacy, key] of Object.entries(LEGACY_TO_KEY)) {
    out[legacy] = Boolean(values[key]);
  }
  return out;
}
