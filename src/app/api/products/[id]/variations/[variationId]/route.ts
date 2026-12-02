import { NextResponse } from "next/server";
import {
  deleteProductVariation,
  updateProductVariation,
} from "@/lib/api/woocommerce";
import type { ProductVariationInput } from "@/types";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PUT(
  request: Request,
  {
    params,
  }: { params: Promise<{ id: string; variationId: string }> },
) {
  const values = await params;
  const productId = parseId(values.id);
  const variationId = parseId(values.variationId);

  if (productId === null || variationId === null) {
    return NextResponse.json({ error: "Invalid ids." }, { status: 400 });
  }

  let input: ProductVariationInput;

  try {
    input = (await request.json()) as ProductVariationInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    return NextResponse.json(
      await updateProductVariation(productId, variationId, input),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Variation could not be updated.",
      },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _request: Request,
  {
    params,
  }: { params: Promise<{ id: string; variationId: string }> },
) {
  const values = await params;
  const productId = parseId(values.id);
  const variationId = parseId(values.variationId);

  if (productId === null || variationId === null) {
    return NextResponse.json({ error: "Invalid ids." }, { status: 400 });
  }

  try {
    await deleteProductVariation(productId, variationId);
    return NextResponse.json({ id: variationId });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Variation could not be deleted.",
      },
      { status: 502 },
    );
  }
}