import { NextResponse } from "next/server";
import { bulkUpdateOrders } from "@/lib/action/orders";
import { isEditableOrderStatus } from "@/lib/order-status";
import type { OrderBulkUpdateInput } from "@/types";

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
          input.ids.filter((id) => Number.isInteger(id) && Number(id) > 0),
        ),
      )
    : [];

  if (ids.length === 0 || ids.length > 50) {
    return NextResponse.json(
      { error: "Select between 1 and 50 orders." },
      { status: 422 },
    );
  }

  if (!isEditableOrderStatus(input.status)) {
    return NextResponse.json(
      { error: "Invalid order status." },
      { status: 422 },
    );
  }

  try {
    return NextResponse.json(
      await bulkUpdateOrders({ ids, status: input.status }),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Bulk update failed.",
      },
      { status: 502 },
    );
  }
}
