export function normalizeCustomerPhoneKey(phone?: string | null): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length >= 13) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}

/**
 * Matches backend `customerKey()` in erp-server/src/modules/customers/customers.service.ts:
 * normalized BD phone -> lowercase email -> `order-{orderId}`.
 */
export function customerDetailHref(input: {
  phone?: string | null;
  email?: string | null;
  orderId?: number | null;
}): string | null {
  const phone = normalizeCustomerPhoneKey(input.phone);
  if (phone) return `/customers/${encodeURIComponent(phone)}`;

  const email = (input.email ?? "").trim().toLowerCase();
  if (email) return `/customers/${encodeURIComponent(email)}`;

  if (input.orderId && input.orderId > 0) {
    return `/customers/${encodeURIComponent(`order-${input.orderId}`)}`;
  }

  return null;
}
