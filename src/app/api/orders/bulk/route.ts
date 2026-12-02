import { NextResponse } from "next/server";
import { updateOrder } from "@/lib/api/woocommerce";
import { bookSteadfastForOrder } from "@/lib/courier";
import type {
  OrderBulkResult,
  OrderBulkUpdateInput,
  WooOrderStatus,
} from "@/types";

const STATUSES = new Set<WooOrderStatus>([
  "pending",
  "processing",
  "on-hold",
  "completed",
  "cancelled",
  "refunded",
  "failed",
]);

export async function POST(request: Request) {
  let input: OrderBulkUpdateInput;

  try {
    input = (await request.json()) as OrderBulkUpdateInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const ids = Array.isArray(input.ids)
    ? Array.from(
        new Set(
          input.ids.filter(
            (id) => Number.isInteger(id) && Number(id) > 0,
          ),
        ),
      )
    : [];

  if (ids.length === 0 || ids.length > 50) {
    return NextResponse.json(
      { error: "Select between 1 and 50 orders." },
      { status: 422 },
    );
  }

  if (!STATUSES.has(input.status)) {
    return NextResponse.json(
      { error: "Invalid order status." },
      { status: 422 },
    );
  }

  const result: OrderBulkResult = {
    updated: [],
    failed: [],
    booked: [],
    bookingErrors: [],
  };

  await Promise.all(
    ids.map(async (id) => {
      try {
        await updateOrder(id, { status: input.status });
        result.updated.push(id);

        if (input.status === "processing") {
          try {
            const booking = await bookSteadfastForOrder(id);
            if (booking.booked) {
              result.booked.push(id);
            }
          } catch (error) {
            result.bookingErrors.push({
              id,
              error:
                error instanceof Error
                  ? error.message
                  : "SteadFast booking failed.",
            });
          }
        }
      } catch (error) {
        result.failed.push({
          id,
          error:
            error instanceof Error
              ? error.message
              : "Order could not be updated.",
        });
      }
    }),
  );

  result.updated.sort((a, b) => a - b);
  result.failed.sort((a, b) => a.id - b.id);
  result.booked.sort((a, b) => a - b);
  result.bookingErrors.sort((a, b) => a.id - b.id);

  return NextResponse.json(result);
}
