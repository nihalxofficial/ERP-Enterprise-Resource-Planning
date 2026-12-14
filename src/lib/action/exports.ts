"use server";

import { getProductCategories, getProductsPageData } from "@/lib/api/products";
import { getActivityLogs, getStockMovements } from "@/lib/api/operations";
import { getScanHistory, getSteadfastReturnRequests } from "@/lib/api/courier";
import { getExpenses } from "@/lib/api/expenses";
import { getReminders } from "@/lib/api/reminders";
import { listManagedUsers } from "@/lib/api/users";
import { getAccountsData } from "@/lib/api/accounts";
import { getAssignments } from "@/lib/api/orders";
import { backendFetch } from "@/lib/core/server";
import type { ProductListFilters } from "@/types";

function cell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(cell).join(",")];
  for (const row of rows) lines.push(row.map(cell).join(","));
  return `\ufeff${lines.join("\r\n")}`;
}

export async function exportProductsCsv(
  filters: ProductListFilters,
): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const data = await getProductsPageData({ ...filters, page });
    totalPages = data.totalPages;
    for (const product of data.products) {
      rows.push([
        product.id,
        product.name,
        product.sku,
        product.type,
        product.status,
        product.price,
        product.stockQuantity ?? "",
        product.stockStatus,
        product.manageStock ? "yes" : "no",
        product.lowStockAmount ?? "",
        product.variationCount,
        product.attributes.join(", "),
        product.image,
        product.dateCreated,
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);

  return toCsv(
    [
      "ID",
      "Name",
      "SKU",
      "Type",
      "Status",
      "Price",
      "Stock quantity",
      "Stock status",
      "Manage stock",
      "Low stock amount",
      "Variations",
      "Attributes",
      "Image URL",
      "Created",
    ],
    rows,
  );
}

export async function exportProductCategoriesCsv(): Promise<string> {
  const categories = await getProductCategories();
  return toCsv(
    ["ID", "Name", "Slug", "Parent", "Count", "Description", "Image URL"],
    categories.map((category) => [
      category.id,
      category.name,
      category.slug,
      category.parent,
      category.count,
      category.description,
      category.image?.src ?? "",
    ]),
  );
}

export async function exportProductHistoryCsv(filters: {
  q?: string;
  type?: string;
  sort?: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const data = await getStockMovements({ ...filters, page });
    totalPages = data.totalPages;
    for (const movement of data.items) {
      rows.push([
        movement.createdAt,
        movement.productName ?? movement.productId,
        movement.variationId ?? "",
        movement.type,
        movement.quantity,
        movement.beforeQty ?? "",
        movement.afterQty ?? "",
        movement.beforePrice ?? "",
        movement.afterPrice ?? "",
        movement.orderId ?? "",
        movement.actorName ?? movement.actorId ?? "",
        movement.note ?? "",
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 500);

  return toCsv(
    [
      "Date",
      "Product",
      "Variation",
      "Type",
      "Quantity",
      "Before qty",
      "After qty",
      "Before price",
      "After price",
      "Order",
      "Actor",
      "Note",
    ],
    rows,
  );
}

export async function exportOrdersCsv(filters: {
  status: string;
  search: string;
  range: string;
  sort: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const query = new URLSearchParams({
      status: filters.status,
      q: filters.search,
      range: filters.range,
      sort: filters.sort,
      page: String(page),
    });
    const data = await backendFetch<import("@/types").OrderListPageData>(
      `/orders?${query.toString()}`,
    );
    totalPages = data.totalPages;
    for (const order of data.orders) {
      rows.push([
        order.number,
        order.id,
        order.customer,
        order.email,
        order.phone,
        order.status,
        order.total,
        order.items,
        order.date,
        order.paymentMethod,
        order.city,
        order.assigneeName ?? "",
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return toCsv(
    ["Order", "ID", "Customer", "Email", "Phone", "Status", "Total", "Items", "Date", "Payment", "City", "Assignee"],
    rows,
  );
}

export async function exportCustomersCsv(filters: {
  q: string;
  filter: string;
  sort: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const query = new URLSearchParams({
      q: filters.q,
      filter: filters.filter,
      sort: filters.sort,
      page: String(page),
    });
    const data = await backendFetch<import("@/types").CustomersPageData>(
      `/customers?${query.toString()}`,
    );
    totalPages = data.totalPages;
    for (const customer of data.customers) {
      rows.push([
        customer.name,
        customer.phone,
        customer.email,
        customer.city,
        customer.address,
        customer.ordersCount,
        customer.cancelledCount,
        customer.totalSpent,
        customer.lastOrderDate,
        customer.assigneeName ?? "",
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return toCsv(
    ["Name", "Phone", "Email", "City", "Address", "Orders", "Cancelled", "Spent", "Last order", "Assignee"],
    rows,
  );
}

export async function exportEmployeesCsv(filters: {
  q: string;
  role: string;
  status: string;
  sort: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const data = await listManagedUsers({ ...filters, page } as import("@/types").UserListFilters);
    totalPages = data.totalPages;
    for (const user of data.users) {
      rows.push([
        user.name,
        user.email,
        user.role,
        user.status,
        user.phone ?? "",
        user.department ?? "",
        user.designation ?? "",
        user.employeeCode ?? "",
        user.orderAssignments,
        user.customerAssignments,
        user.createdAt,
        user.lastLoginAt ?? "",
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return toCsv(
    ["Name", "Email", "Role", "Status", "Phone", "Department", "Designation", "Employee code", "Orders", "Customers", "Joined", "Last login"],
    rows,
  );
}

export async function exportActivityCsv(filters: {
  domain?: string;
  q?: string;
  date?: string;
  role?: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const data = await getActivityLogs({ ...filters, page, limit: 100 });
    totalPages = data.totalPages;
    for (const item of data.items) {
      rows.push([
        item.createdAt,
        item.actor ?? "",
        item.actorRole ?? "",
        item.action,
        item.entity ?? "",
        item.entityId ?? "",
        JSON.stringify(item.meta ?? ""),
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return toCsv(
    ["Date", "Actor", "Role", "Action", "Entity", "Entity ID", "Meta"],
    rows,
  );
}

export async function exportExpensesCsv(): Promise<string> {
  const data = await getExpenses();
  const summary =
    [
      "Stat,Value",
      "Total expenses," + data.totalAmount,
      "Entries," + data.items.length,
      "Categories," + new Set(data.items.map((item) => item.category)).size,
      "",
    ].join("\r\n") + "\r\n";
  const table = toCsv(
    ["Date", "Category", "Amount", "Payment method", "Reference", "Note", "Created by"],
    data.items.map((item) => [
      item.date,
      item.category,
      item.amount,
      item.paymentMethod ?? "",
      item.referenceId ?? "",
      item.note ?? "",
      item.createdBy ?? "",
    ]),
  ).replace("\ufeff", "");
  return summary + table;
}

export async function exportCourierBookingsCsv(
  filter: string,
  range = "all",
  consignmentIds?: string[],
): Promise<string> {
  const rows: unknown[][] = [];
  const idSet =
    consignmentIds && consignmentIds.length > 0
      ? new Set(consignmentIds)
      : null;
  let page = 1;
  let totalPages = 1;
  do {
    const query = new URLSearchParams({
      filter,
      range,
      page: String(page),
    });
    const data = await backendFetch<import("@/types").CourierBookingsPageData>(
      `/courier?${query.toString()}`,
    );
    totalPages = data.totalPages;
    for (const booking of data.bookings) {
      if (
        idSet &&
        !idSet.has(booking.consignmentId) &&
        !idSet.has(booking.trackingCode) &&
        !idSet.has(booking.invoice)
      ) {
        continue;
      }
      rows.push([
        booking.consignmentId,
        booking.invoice,
        booking.trackingCode,
        booking.recipientName,
        booking.recipientPhone,
        booking.recipientAddress,
        booking.codAmount,
        booking.status,
        booking.stateLabel,
        booking.webhookStatus ?? "",
        booking.note ?? "",
        booking.createdAt,
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return toCsv(
    ["Consignment", "Invoice", "Tracking", "Recipient", "Phone", "Address", "COD", "Status", "State", "Webhook", "Note", "Created"],
    rows,
  );
}

export async function exportRemindersCsv(): Promise<string> {
  const data = await getReminders();
  return toCsv(
    ["Type", "Reference", "Due", "Status", "Note", "Created by"],
    data.items.map((item) => [
      item.type,
      item.referenceId ?? "",
      item.dueAt,
      item.status,
      item.note ?? "",
    ]),
  );
}


export async function exportScanHistoryCsv(filters: { q?: string; range?: string }): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const data = await getScanHistory({ ...filters, page, perPage: 100 });
    totalPages = data.totalPages;
    for (const row of data.rows) {
      rows.push([
        row.scannedAt,
        row.consignmentId,
        row.invoice,
        row.orderId ?? "",
        row.trackingCode,
        row.scannedBy,
        row.device,
        row.parcelStatus,
        row.returnStatus,
        row.items.map((item) => `${item.name} x${item.quantity}`).join("; "),
      ]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return toCsv(
    ["Scanned at", "Consignment", "Invoice", "Order", "Tracking", "Scanned by", "Device", "Parcel status", "Return status", "Items"],
    rows,
  );
}

export async function exportReturnsCsv(): Promise<string> {
  const rows: unknown[][] = [];
  for (let page = 1; page <= 50; page += 1) {
    const items = await getSteadfastReturnRequests(page);
    if (items.length === 0) break;
    for (const item of items) {
      rows.push([
        item.id,
        item.consignmentId,
        item.invoice ?? "",
        item.orderId ?? "",
        item.trackingCode ?? "",
        item.reason,
        item.status,
        item.createdAt,
        item.updatedAt ?? "",
      ]);
    }
  }
  return toCsv(
    ["Request ID", "Consignment", "Invoice", "Order", "Tracking", "Reason", "Status", "Created", "Updated"],
    rows,
  );
}


export async function exportAccountsPayoutsCsv(range: string): Promise<string> {
  const rows: unknown[][] = [];
  const seen = new Set<string>();
  let first = { balance: null as number | null, codInTransit: 0, payoutsTotal: 0 };
  for (let page = 1; page <= 50; page += 1) {
    const data = await getAccountsData(range, String(page));
    if (page === 1) {
      first = { balance: data.balance, codInTransit: data.codInTransit, payoutsTotal: data.payoutsTotal };
    }
    if (data.payouts.length === 0) break;
    for (const payout of data.payouts) {
      if (seen.has(payout.id)) continue;
      seen.add(payout.id);
      rows.push([
        payout.id,
        payout.dateLabel,
        payout.amount,
        payout.method,
        payout.parcels ?? "",
      ]);
    }
    if (data.payoutsTotal > 0 && seen.size >= data.payoutsTotal) break;
  }
  const summary =
    [
      "Stat,Value",
      "SteadFast balance," + (first.balance ?? ""),
      "COD in transit," + first.codInTransit,
      "Payouts received," + first.payoutsTotal,
      "Payout count," + seen.size,
      "",
    ].join("\r\n") + "\r\n";
  return summary + toCsv(["Payment ID", "Date", "Amount", "Method", "Parcels"], rows).replace("\ufeff", "");
}



function statsBlock(stats: { total: number; done: number; pending: number }): string {
  return (
    ["Stat,Value", "Total," + stats.total, "Done," + stats.done, "Pending," + stats.pending, ""].join("\r\n") +
    "\r\n"
  );
}

export async function exportOrderAssignmentsCsv(filters: {
  q: string; status: string; sort: string; range: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1; let totalPages = 1;
  let stats = { total: 0, done: 0, pending: 0 };
  do {
    const data = await getAssignments({ ...filters, page });
    totalPages = data.totalPages;
    stats = data.stats;
    for (const row of data.rows) {
      rows.push([row.orderNumber, row.customerName, row.orderStatus, row.assigneeName ?? "", row.status, row.note ?? "", row.createdAt, ""]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return statsBlock(stats) + toCsv(["Order", "Customer", "Order status", "Assignee", "Status", "Note", "Created", "Done"], rows).replace("\ufeff", "");
}

export async function exportCustomerAssignmentsCsv(filters: {
  q: string; status: string; sort: string; range: string;
}): Promise<string> {
  const rows: unknown[][] = [];
  let page = 1; let totalPages = 1;
  let stats = { total: 0, done: 0, pending: 0 };
  do {
    const query = new URLSearchParams({ q: filters.q, status: filters.status, sort: filters.sort, range: filters.range, page: String(page), perPage: "20" });
    const data = await backendFetch<import("@/types").CustomerAssignmentPageData>("/customers/assignments/page?" + query.toString());
    totalPages = data.totalPages;
    stats = data.stats;
    for (const row of data.rows) {
      rows.push([row.customerName ?? row.customerKey, row.customerKey, row.assigneeName ?? "", row.status, row.note ?? "", row.createdAt, ""]);
    }
    page += 1;
  } while (page <= totalPages && page <= 200);
  return statsBlock(stats) + toCsv(["Customer", "Key", "Assignee", "Status", "Note", "Created", "Done"], rows).replace("\ufeff", "");
}



export async function exportAccountsOverviewCsv(range: string): Promise<string> {
  const data = await getAccountsData(range, "1");
  const stats = [
    "Stat,Value",
    "Revenue," + data.revenue,
    "Orders," + data.orders,
    "Average order value," + data.averageOrderValue,
    "Gross profit," + data.grossProfit,
    "Expenses," + data.expensesTotal,
    "Net profit," + data.netProfit,
    "Product revenue," + data.productRevenue,
    "Known COGS," + data.cogs,
    "COGS coverage," + data.coverage,
    "Payout received," + data.payoutReceived,
    "Receivable," + data.receivable,
    "SteadFast balance," + (data.balance ?? ""),
    "COD in transit," + data.codInTransit,
    "",
  ].join("\r\n");
  const monthly = toCsv(
    ["Month", "Orders", "Revenue", "Cost", "Profit"],
    data.monthly.map((row) => [row.label, row.orders, row.revenue, row.cost, row.profit]),
  ).replace("\ufeff", "");
  const products = toCsv(
    ["Product", "Quantity", "Revenue", "Cost", "Profit", "Cost known"],
    data.productRows.map((row) => [row.name, row.quantity, row.revenue, row.cost, row.profit ?? "", row.costKnown ? "yes" : "no"]),
  ).replace("\ufeff", "");
  return stats + "\r\n\r\nMonthly\r\n" + monthly + "\r\n\r\nProduct profit\r\n" + products;
}
