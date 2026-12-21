import type {
  DuplicatePurchaseCheck,
  DuplicatePurchaseOrderRef,
  DuplicatePurchaseProduct,
  OrderDetail,
  OrderListItem,
} from "@/types";

export const DUPLICATE_PURCHASE_WINDOW_DAYS = 3;
export const DUPLICATE_PURCHASE_WINDOW_MS =
  DUPLICATE_PURCHASE_WINDOW_DAYS * 24 * 60 * 60 * 1000;

const NON_PURCHASE_STATUSES = new Set([
  "cancelled",
  "canceled",
  "failed",
  "refunded",
  "trash",
]);

export interface DuplicateCandidate {
  listItem: OrderListItem;
  detail: OrderDetail;
}

export function normalizePhone(value?: string | null): string {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("880") && digits.length >= 13) {
    digits = `0${digits.slice(3)}`;
  } else if (digits.startsWith("88") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  } else if (digits.length === 10 && digits.startsWith("1")) {
    digits = `0${digits}`;
  }
  return digits;
}

export function normalizeEmail(value?: string | null): string {
  return String(value ?? "").trim().toLowerCase();
}

export function normalizeName(value?: string | null): string {
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function normalizeProductName(value?: string | null): string {
  return String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function orderCustomerName(order: {
  customerName?: string;
  firstName?: string;
  lastName?: string;
}): string {
  return (
    order.customerName?.trim() ||
    [order.firstName, order.lastName].filter(Boolean).join(" ").trim() ||
    "Customer"
  );
}

export function isWithinDuplicateWindow(
  dateValue: string | undefined | null,
  now = Date.now(),
  windowMs = DUPLICATE_PURCHASE_WINDOW_MS,
): boolean {
  if (!dateValue) return false;
  const timestamp = new Date(dateValue).getTime();
  if (!Number.isFinite(timestamp)) return false;
  return timestamp >= now - windowMs;
}

export function isCountablePurchaseStatus(status?: string | null): boolean {
  const value = String(status ?? "").trim().toLowerCase();
  return !NON_PURCHASE_STATUSES.has(value);
}

export function isSameCustomer(
  current: Pick<OrderDetail, "customerName" | "firstName" | "lastName" | "phone" | "email">,
  candidate: Pick<OrderListItem, "customer" | "phone" | "email">,
): boolean {
  const currentPhone = normalizePhone(current.phone);
  const candidatePhone = normalizePhone(candidate.phone);
  if (currentPhone && candidatePhone) return currentPhone === candidatePhone;

  const currentEmail = normalizeEmail(current.email);
  const candidateEmail = normalizeEmail(candidate.email);
  if (currentEmail && candidateEmail) return currentEmail === candidateEmail;

  const currentName = normalizeName(orderCustomerName(current));
  const candidateName = normalizeName(candidate.customer);
  return Boolean(currentName && candidateName && currentName === candidateName);
}

export function getOrderProductNames(
  order: Pick<OrderDetail, "items" | "productName">,
): string[] {
  const names: string[] = [];
  const seen = new Set<string>();

  const add = (raw: string | undefined | null) => {
    const name = String(raw ?? "").trim();
    const key = normalizeProductName(name);
    if (!key || seen.has(key)) return;
    seen.add(key);
    names.push(name);
  };

  for (const item of order.items ?? []) {
    add(item.name || item.sku);
  }

  if (names.length === 0 && order.productName) {
    const parts = String(order.productName)
      .split(/\s*,\s*/)
      .map((part) => part.trim())
      .filter(Boolean);
    for (const part of parts) add(part);
  }

  return names;
}

export function buildDuplicateSearchTerms(
  order: Pick<OrderDetail, "customerName" | "firstName" | "lastName" | "phone" | "email">,
): string[] {
  const terms: string[] = [];
  const seen = new Set<string>();
  const add = (value?: string | null) => {
    const term = String(value ?? "").trim();
    const key = term.toLowerCase();
    if (!term || seen.has(key)) return;
    if (term.length < 2) return;
    seen.add(key);
    terms.push(term);
  };

  const phone = String(order.phone ?? "").trim();
  add(phone);
  const normalizedPhone = normalizePhone(phone);
  if (normalizedPhone && normalizedPhone.length >= 6) add(normalizedPhone);
  const email = normalizeEmail(order.email);
  if (email.includes("@")) add(email);
  add(orderCustomerName(order));

  return terms;
}

export function isBookableForDuplicateCheck(
  order: OrderDetail,
  ignoreBookingState = false,
): boolean {
  if (ignoreBookingState) return true;
  if (String(order.status ?? "").toLowerCase() !== "processing") return false;
  if (order.courier?.consignmentId || order.courier?.trackingCode) return false;
  return true;
}

export function emptyDuplicateCheck(
  orderId: number,
  base?: Partial<DuplicatePurchaseCheck>,
): DuplicatePurchaseCheck {
  return {
    orderId,
    orderNumber: base?.orderNumber || String(orderId),
    customerName: base?.customerName || "",
    phone: base?.phone || "",
    email: base?.email || "",
    requiresConfirmation: false,
    products: [],
    recentOrders: [],
    checkError: base?.checkError,
  };
}

export function buildDuplicatePurchaseCheck(
  current: OrderDetail,
  candidates: DuplicateCandidate[],
  now = Date.now(),
): DuplicatePurchaseCheck {
  const currentProducts = getOrderProductNames(current);
  const base: DuplicatePurchaseCheck = {
    orderId: current.id,
    orderNumber: current.number || String(current.id),
    customerName: orderCustomerName(current),
    phone: String(current.phone ?? "").trim(),
    email: normalizeEmail(current.email),
    requiresConfirmation: false,
    products: [],
    recentOrders: [],
  };

  if (currentProducts.length === 0) return base;

  const productCounts = new Map<string, DuplicatePurchaseProduct>();
  for (const name of currentProducts) {
    const key = normalizeProductName(name);
    if (!key) continue;
    if (!productCounts.has(key)) {
      productCounts.set(key, { name, count: 1 });
    }
  }

  const matchedOrders: DuplicatePurchaseOrderRef[] = [];

  for (const candidate of candidates) {
    const { listItem, detail } = candidate;
    if (listItem.id === current.id) continue;
    if (!isCountablePurchaseStatus(listItem.status)) continue;
    if (!isWithinDuplicateWindow(listItem.date, now)) continue;
    if (!isSameCustomer(current, listItem)) continue;

    const candidateProducts = new Set(
      getOrderProductNames(detail)
        .map((name) => normalizeProductName(name))
        .filter(Boolean),
    );
    if (candidateProducts.size === 0) continue;

    let matched = false;
    for (const [key, entry] of productCounts) {
      if (candidateProducts.has(key)) {
        entry.count += 1;
        matched = true;
      }
    }

    if (matched) {
      matchedOrders.push({
        id: listItem.id,
        number: listItem.number || String(listItem.id),
        date: listItem.date,
        dateLabel: listItem.dateLabel,
      });
    }
  }

  const products = Array.from(productCounts.values())
    .filter((product) => product.count > 1)
    .sort((left, right) => {
      if (right.count !== left.count) return right.count - left.count;
      return left.name.localeCompare(right.name);
    });

  matchedOrders.sort(
    (left, right) =>
      new Date(right.date ?? 0).getTime() - new Date(left.date ?? 0).getTime(),
  );

  return {
    ...base,
    requiresConfirmation: products.length > 0,
    products,
    recentOrders: matchedOrders,
  };
}
