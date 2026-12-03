import { NextResponse } from "next/server";
import { createProductVariation } from "@/lib/action/products";
import type { ProductVariationInput } from "@/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const productId = Number((await params).id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  let input: ProductVariationInput;

  try {
    input = (await request.json()) as ProductVariationInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!input.attributes || input.attributes.length === 0) {
    return NextResponse.json(
      { error: "Variation attributes are required." },
      { status: 422 },
    );
  }

  if (!input.regularPrice?.trim()) {
    return NextResponse.json(
      { error: "Regular price is required." },
      { status: 422 },
    );
  }

  if (
    input.manageStock &&
    input.stockQuantity !== undefined &&
    (!Number.isInteger(input.stockQuantity) || input.stockQuantity < 0)
  ) {
    return NextResponse.json(
      { error: "Stock quantity must be zero or more." },
      { status: 422 },
    );
  }

  try {
    return NextResponse.json(
      await createProductVariation(productId, input),
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Variation could not be created.",
      },
      { status: 502 },
    );
  }
}