import {
  createSteadfastOrder,
  getSteadfastBalance,
  getSteadfastParcelsByState,
  getSteadfastParcelStates,
} from "@/lib/api/steadfast";
import {
  getOrderById,
  getOrdersPage,
  updateOrderMeta,
} from "@/lib/api/woocommerce";
import {
  getCurrencyDisplay,
  getSteadfastStatus,
  getWooCommerceStatus,
  isSteadfastAutoBookEnabled,
} from "@/lib/config/env";
import type {
  CourierBookingRow,
  CourierBookingsPageData,
  CourierStateFilter,
  SteadfastParcelItem,
  SteadfastParcelStateKey,
  SteadfastParcelStates,
  UnbookedWooOrder,
  WooOrder,
  WooOrderMeta,
} from "@/types";

const CONSIGNMENT_META = "_steadfast_consignment_id";
const TRACKING_META = "_steadfast_tracking_code";
const STATUS_META = "_steadfast_status";

export interface SteadfastBookingResult {
  booked: boolean;
  consignmentId?: string;
  reason?: string;
}

function metaValue(order: WooOrder, key: string): string {
  const entry = (order.meta_data ?? []).find(
    (item: WooOrderMeta) => item.key === key,
  );

  return entry && entry.value !== undefined && entry.value !== null
    ? String(entry.value)
    : "";
}

function customerName(order: WooOrder): string {
  const billing = order.billing ?? order.shipping;
  const name = [billing?.first_name, billing?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || billing?.company || "Customer";
}

function customerAddress(order: WooOrder): string {
  const billing = order.billing ?? order.shipping;

  return [
    billing?.address_1,
    billing?.address_2,
    billing?.city,
    billing?.state,
    billing?.postcode,
    billing?.country,
  ]
    .filter(Boolean)
    .join(", ");
}

// Books a confirmed WooCommerce order on SteadFast and writes the
// consignment back to order meta to prevent duplicate bookings.
export async function bookSteadfastForOrder(
  orderOrId: WooOrder | number,
): Promise<SteadfastBookingResult> {
  if (!isSteadfastAutoBookEnabled()) {
    return { booked: false, reason: "Auto-book is disabled." };
  }

  if (!getSteadfastStatus().configured) {
    return { booked: false, reason: "SteadFast is not configured." };
  }

  const order =
    typeof orderOrId === "number"
      ? await getOrderById(orderOrId)
      : orderOrId;

  if (metaValue(order, CONSIGNMENT_META)) {
    return { booked: false, reason: "Order is already booked." };
  }

  const billing = order.billing ?? order.shipping;
  const phone = billing?.phone ?? "";
  const address = customerAddress(order);

  if (!phone || !address) {
    return {
      booked: false,
      reason: "Order is missing a phone number or address.",
    };
  }

  const total = Number(order.total) || 0;
  const paymentMethod = (order.payment_method ?? "").toLowerCase();
  const codAmount =
    paymentMethod && paymentMethod !== "cod" ? 0 : total;

  const booking = await createSteadfastOrder({
    invoice: order.number ?? String(order.id),
    recipientName: customerName(order),
    recipientPhone: phone,
    recipientAddress: address,
    codAmount,
    note: (order.customer_note ?? "").slice(0, 480),
  });

  try {
    await updateOrderMeta(order.id, [
      { key: CONSIGNMENT_META, value: booking.consignmentId },
      { key: TRACKING_META, value: booking.trackingCode },
      { key: STATUS_META, value: booking.status },
    ]);
  } catch (error) {
    throw new Error(
      `Booked consignment ${booking.consignmentId}, but could not save it to the order: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }

  return { booked: true, consignmentId: booking.consignmentId };
}

const STATE_LABELS: Record<SteadfastParcelStateKey, string> = {
  in_review: "In Review",
  delivery_processing: "Delivery Processing",
  cod_processing: "COD Processing",
  return_requests: "Return Requests",
};

const EMPTY_STATES: SteadfastParcelStates = {
  in_review: { count: 0, cod_amount: 0 },
  delivery_processing: { count: 0, cod_amount: 0 },
  cod_processing: { count: 0, cod_amount: 0 },
  return_requests: { count: 0 },
};

const VALID_FILTERS: CourierStateFilter[] = [
  "all",
  "in_review",
  "delivery_processing",
  "cod_processing",
  "return_requests",
];

export function normalizeCourierFilter(value?: string): CourierStateFilter {
  return VALID_FILTERS.includes(value as CourierStateFilter)
    ? (value as CourierStateFilter)
    : "all";
}

function mapParcel(
  item: SteadfastParcelItem,
  stateKey: SteadfastParcelStateKey,
): CourierBookingRow {
  return {
    consignmentId: String(item.consignment_id ?? ""),
    trackingCode: item.tracking_code ?? "",
    invoice: item.invoice ?? "",
    recipientName: item.recipient_name ?? "—",
    recipientPhone: item.recipient_phone ?? "—",
    recipientAddress: item.recipient_address ?? "—",
    codAmount: Number(item.cod_amount) || 0,
    status: item.delivery_status || item.status || stateKey,
    stateLabel: STATE_LABELS[stateKey],
    createdAt: item.created_at ?? "",
  };
}

export async function getCourierBookingsData(
  filter: CourierStateFilter = "all",
  page = 1,
): Promise<CourierBookingsPageData> {
  const { currencySymbol } = getCurrencyDisplay();
  const warnings: string[] = [];

  const [balanceResult, statesResult] = await Promise.allSettled([
    getSteadfastBalance(),
    getSteadfastParcelStates(),
  ]);

  const balance =
    balanceResult.status === "fulfilled" ? balanceResult.value : null;
  const states =
    statesResult.status === "fulfilled" ? statesResult.value : EMPTY_STATES;

  if (balanceResult.status === "rejected" || statesResult.status === "rejected") {
    warnings.push("Some SteadFast summary metrics could not be loaded.");
  }

  if (filter !== "all") {
    const list = await getSteadfastParcelsByState(filter, page);
    return {
      balance,
      states,
      bookings: (list.data ?? []).map((item) => mapParcel(item, filter)),
      filter,
      page: list.meta?.current_page ?? page,
      totalPages: list.meta?.last_page ?? 1,
      totalResults: list.meta?.total ?? list.data?.length ?? 0,
      currencySymbol,
      warnings,
    };
  }

  const activeStates: SteadfastParcelStateKey[] = [
    "in_review",
    "delivery_processing",
    "cod_processing",
  ];
  const stateLists = await Promise.allSettled(
    activeStates.map((state) => getSteadfastParcelsByState(state, 1)),
  );

  const combined: CourierBookingRow[] = [];
  stateLists.forEach((result, index) => {
    if (result.status === "fulfilled") {
      const stateKey = activeStates[index];
      combined.push(
        ...(result.value.data ?? []).map((item) => mapParcel(item, stateKey)),
      );
    }
  });

  combined.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return {
    balance,
    states,
    bookings: combined,
    filter: "all",
    page: 1,
    totalPages: 1,
    totalResults: combined.length,
    currencySymbol,
    warnings,
  };
}

export async function getUnbookedWooOrders(): Promise<UnbookedWooOrder[]> {
  if (!getWooCommerceStatus().configured) return [];

  try {
    const { orders } = await getOrdersPage({
      page: 1,
      perPage: 50,
      status: "processing",
    });

    return orders
      .filter(
        (order) =>
          !metaValue(order, CONSIGNMENT_META) &&
          !metaValue(order, "steadfast_consignment_id"),
      )
      .map((order) => ({
        id: order.id,
        number: order.number || String(order.id),
        customerName: customerName(order),
        phone: (order.billing?.phone ?? "").trim(),
        address: customerAddress(order),
        codAmount: Number(order.total) || 0,
        dateCreated: order.date_created,
      }));
  } catch {
    return [];
  }
}
