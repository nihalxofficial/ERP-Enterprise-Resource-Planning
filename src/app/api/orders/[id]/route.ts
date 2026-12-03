import { NextResponse } from "next/server";
import { deleteOrder, updateOrder } from "@/lib/action/orders";
import { bookSteadfastForOrder } from "@/lib/action/courier";
import { isEditableOrderStatus } from "@/lib/order-status";
import { getOrderDetail } from "@/lib/orders";
import type { OrderUpdateInput } from "@/types";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);

  if (id === null) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  try {
    return NextResponse.json(await getOrderDetail(id));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Order could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);

  if (id === null) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  let input: OrderUpdateInput;

  try {
    input = (await request.json()) as OrderUpdateInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (input.status && !isEditableOrderStatus(input.status)) {
    return NextResponse.json(
      { error: "Invalid order status." },
      { status: 422 },
    );
  }

  try {
    await updateOrder(id, input);

    let steadfastBooking:
      | { booked: boolean; consignmentId?: string; reason?: string }
      | undefined;

    if (input.status === "processing") {
      try {
        steadfastBooking = await bookSteadfastForOrder(id);
      } catch (bookingError) {
        steadfastBooking = {
          booked: false,
          reason:
            bookingError instanceof Error
              ? bookingError.message
              : "SteadFast booking failed.",
        };
      }
    }

    return NextResponse.json({
      ...(await getOrderDetail(id)),
      steadfastBooking,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Order could not be updated.",
      },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);

  if (id === null) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  try {
    await deleteOrder(id);
    return NextResponse.json({ id });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Order could not be deleted.",
      },
      { status: 502 },
    );
  }
}
