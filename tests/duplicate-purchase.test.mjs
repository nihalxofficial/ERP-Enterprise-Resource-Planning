import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDuplicatePurchaseCheck,
  normalizePhone,
  isBookableForDuplicateCheck,
  DUPLICATE_PURCHASE_WINDOW_MS,
} from "../src/lib/duplicate-purchase.ts";

const NOW = Date.UTC(2026, 11, 21, 12, 0, 0);
const TWO_DAYS_AGO = new Date(NOW - 2 * 24 * 60 * 60 * 1000).toISOString();
const FOUR_DAYS_AGO = new Date(NOW - 4 * 24 * 60 * 60 * 1000).toISOString();

function detail(overrides = {}) {
  return {
    id: 100,
    number: "100",
    status: "processing",
    total: 1000,
    codCap: 1000,
    subtotal: 1000,
    shippingTotal: 0,
    discountTotal: 0,
    refundedTotal: 0,
    paid: false,
    currency: "BDT",
    currencySymbol: "৳",
    dateLabel: "",
    datePaidLabel: "",
    dateCompletedLabel: "",
    customerName: "Rahim Uddin",
    firstName: "Rahim",
    lastName: "Uddin",
    email: "rahim@example.com",
    phone: "01712345678",
    company: "",
    address: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postcode: "",
    country: "",
    paymentMethod: "",
    paymentMethodId: "",
    transactionId: "",
    customerNote: "",
    productName: "",
    invoice: "INV-100",
    size: "",
    courier: { consignmentId: "", trackingCode: "", status: "" },
    items: [
      {
        id: 1,
        name: "Oversized T-Shirt",
        sku: "TS-1",
        size: "L",
        quantity: 1,
        price: 1000,
        subtotal: 1000,
        total: 1000,
      },
    ],
    notes: [],
    ...overrides,
  };
}

function listItem(overrides = {}) {
  return {
    id: 101,
    number: "101",
    customer: "Rahim Uddin",
    email: "rahim@example.com",
    phone: "01712345678",
    status: "processing",
    total: 1000,
    items: 1,
    date: TWO_DAYS_AGO,
    dateLabel: "19 Dec 2026",
    paymentMethod: "",
    city: "",
    ...overrides,
  };
}

test("normalizes Bangladesh phone formats", () => {
  assert.equal(normalizePhone("+880 1712-345678"), "01712345678");
  assert.equal(normalizePhone("01712345678"), "01712345678");
  assert.equal(normalizePhone("1712345678"), "01712345678");
});

test("flags a repeat customer + product within the last 3 days", () => {
  const check = buildDuplicatePurchaseCheck(
    detail(),
    [{ listItem: listItem(), detail: detail({ id: 101, number: "101", phone: "+8801712345678" }) }],
    NOW,
  );

  assert.equal(check.requiresConfirmation, true);
  assert.deepEqual(check.products, [{ name: "Oversized T-Shirt", count: 2 }]);
  assert.equal(check.recentOrders.length, 1);
  assert.equal(check.recentOrders[0].number, "101");
});

test("ignores orders older than the 3-day window", () => {
  const check = buildDuplicatePurchaseCheck(
    detail(),
    [{ listItem: listItem({ date: FOUR_DAYS_AGO }), detail: detail({ id: 101 }) }],
    NOW,
  );
  assert.equal(check.requiresConfirmation, false);
  assert.equal(check.products.length, 0);
});

test("ignores cancelled/failed/refunded candidate orders", () => {
  for (const status of ["cancelled", "failed", "refunded"]) {
    const check = buildDuplicatePurchaseCheck(
      detail(),
      [{ listItem: listItem({ status }), detail: detail({ id: 101 }) }],
      NOW,
    );
    assert.equal(check.requiresConfirmation, false, status);
  }
});

test("ignores a different customer buying the same product", () => {
  const check = buildDuplicatePurchaseCheck(
    detail(),
    [
      {
        listItem: listItem({ phone: "01899999999", email: "other@example.com", customer: "Other Customer" }),
        detail: detail({ id: 101, phone: "01899999999", email: "other@example.com" }),
      },
    ],
    NOW,
  );
  assert.equal(check.requiresConfirmation, false);
});

test("ignores the same customer buying a different product", () => {
  const check = buildDuplicatePurchaseCheck(
    detail(),
    [
      {
        listItem: listItem(),
        detail: detail({
          id: 101,
          items: [{ id: 2, name: "Denim Jacket", sku: "DJ-1", size: "M", quantity: 1, price: 2000, subtotal: 2000, total: 2000 }],
        }),
      },
    ],
    NOW,
  );
  assert.equal(check.requiresConfirmation, false);
});

test("counts only overlapping products across multiple items", () => {
  const check = buildDuplicatePurchaseCheck(
    detail({
      items: [
        { id: 1, name: "T-Shirt", sku: "TS", size: "L", quantity: 1, price: 500, subtotal: 500, total: 500 },
        { id: 2, name: "Cap", sku: "CAP", size: "", quantity: 1, price: 300, subtotal: 300, total: 300 },
      ],
    }),
    [
      {
        listItem: listItem(),
        detail: detail({
          id: 101,
          items: [
            { id: 3, name: "t-shirt", sku: "TS", size: "M", quantity: 1, price: 500, subtotal: 500, total: 500 },
            { id: 4, name: "Socks", sku: "SCK", size: "", quantity: 1, price: 100, subtotal: 100, total: 100 },
          ],
        }),
      },
    ],
    NOW,
  );
  assert.deepEqual(check.products, [{ name: "T-Shirt", count: 2 }]);
});

test("uses productName fallback when line items are empty", () => {
  const check = buildDuplicatePurchaseCheck(
    detail({ items: [], productName: "Winter Hoodie" }),
    [{ listItem: listItem(), detail: detail({ id: 101, items: [], productName: "winter hoodie" }) }],
    NOW,
  );
  assert.equal(check.requiresConfirmation, true);
  assert.equal(check.products[0].count, 2);
});

test("only checks bookable processing orders unless ignoreBookingState is set", () => {
  assert.equal(isBookableForDuplicateCheck(detail()), true);
  assert.equal(isBookableForDuplicateCheck(detail({ status: "completed" })), false);
  assert.equal(isBookableForDuplicateCheck(detail({ status: "completed" }), true), true);
  assert.equal(
    isBookableForDuplicateCheck(detail({ courier: { consignmentId: "SF1", trackingCode: "", status: "booked" } })),
    false,
  );
  assert.equal(DUPLICATE_PURCHASE_WINDOW_MS, 3 * 24 * 60 * 60 * 1000);
});
