import { NextResponse } from "next/server";
import { createOrder } from "@/lib/api/woocommerce";
import { isEditableOrderStatus } from "@/lib/order-status";
import { getOrdersPageData, normalizeOrderFilters } from "@/lib/orders";
import type { OrderCreateInput } from "@/types";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const filters = normalizeOrderFilters({
    status: params.get("status") ?? undefined,
    q: params.get("q") ?? undefined,
    page: params.get("page") ?? undefined,
    range: params.get("range") ?? undefined,
    sort: params.get("sort") ?? undefined,
  });

  try {
    return NextResponse.json(await getOrdersPageData(filters));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Orders could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  let input: OrderCreateInput;

  try {
    input = (await request.json()) as OrderCreateInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (
    !input.firstName?.trim() ||
    !input.address?.trim() ||
    !Number.isInteger(input.productId) ||
    input.productId <= 0 ||
    !Number.isInteger(input.quantity) ||
    input.quantity <= 0
  ) {
    return NextResponse.json(
      {
        error:
          "First name, address, product and quantity are required.",
      },
      { status: 422 },
    );
  }

  if (input.status && !isEditableOrderStatus(input.status)) {
    return NextResponse.json(
      { error: "Invalid order status." },
      { status: 422 },
    );
  }

  try {
    const order = await createOrder(input);
    return NextResponse.json(
      { id: order.id, number: order.number ?? String(order.id) },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Order could not be created.",
      },
      { status: 502 },
    );
  }
}
