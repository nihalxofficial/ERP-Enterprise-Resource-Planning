import { createSteadfastOrder } from "@/lib/api/steadfast";
import { getOrderById, updateOrderMeta } from "@/lib/api/woocommerce";
import {
  getSteadfastStatus,
  isSteadfastAutoBookEnabled,
} from "@/lib/config/env";
import type { WooOrder, WooOrderMeta } from "@/types";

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
