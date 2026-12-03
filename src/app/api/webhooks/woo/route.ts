import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { bookSteadfastForOrder } from "@/lib/action/courier";
import { getWooCommerceWebhookSecret } from "@/lib/config/env";
import type { WooOrder } from "@/types";

function validSignature(payload: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret)
    .update(payload)
    .digest("base64");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);

  return (
    left.length === right.length && timingSafeEqual(left, right)
  );
}

export async function POST(request: Request) {
  const secret = getWooCommerceWebhookSecret();

  if (!secret) {
    return NextResponse.json(
      { error: "WOOCOMMERCE_WEBHOOK_SECRET is not configured." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-wc-webhook-signature") ?? "";

  if (!signature || !validSignature(rawBody, signature, secret)) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 },
    );
  }

  let order: WooOrder;

  try {
    order = JSON.parse(rawBody) as WooOrder;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const topic = request.headers.get("x-wc-webhook-topic") ?? "order.updated";

  if (!["order.created", "order.updated", "order.deleted"].includes(topic)) {
    return NextResponse.json({ received: true, ignored: true });
  }

  revalidatePath("/orders");
  revalidatePath("/dashboard");

  let booking: { booked: boolean; consignmentId?: string; reason?: string } = {
    booked: false,
    reason: "Order is not confirmed.",
  };

  if (topic !== "order.deleted" && order.status === "processing") {
    try {
      booking = await bookSteadfastForOrder(order);
    } catch (error) {
      booking = {
        booked: false,
        reason:
          error instanceof Error
            ? error.message
            : "SteadFast booking failed.",
      };
      console.error("WooCommerce webhook SteadFast booking failed:", error);
    }
  }

  return NextResponse.json({ received: true, booking });
}
