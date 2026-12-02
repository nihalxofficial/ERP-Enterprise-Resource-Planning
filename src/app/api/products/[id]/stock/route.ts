import { NextResponse } from "next/server";
import {
  updateProductStock,
  updateProductVariationStock,
} from "@/lib/api/woocommerce";
import type { ProductStockAdjustmentInput } from "@/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  let input: ProductStockAdjustmentInput;

  try {
    input = (await request.json()) as ProductStockAdjustmentInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (input.direction !== "in" && input.direction !== "out") {
    return NextResponse.json(
      { error: "Direction must be in or out." },
      { status: 422 },
    );
  }

  if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
    return NextResponse.json(
      { error: "Quantity must be a whole number greater than zero." },
      { status: 422 },
    );
  }

  try {
    if (input.variationId) {
      return NextResponse.json(
        await updateProductVariationStock(id, input.variationId, input),
      );
    }

    return NextResponse.json(await updateProductStock(id, input));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Stock could not be updated.",
      },
      { status: 502 },
    );
  }
}