import { NextResponse } from "next/server";
import { bulkUpdateProductStock } from "@/lib/action/products";
import type { ProductBulkStockInput } from "@/types";

const ACTIONS = new Set(["set", "add", "remove"]);

export async function POST(request: Request) {
  let input: ProductBulkStockInput;

  try {
    input = (await request.json()) as ProductBulkStockInput;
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
      { error: "Select between 1 and 50 products." },
      { status: 422 },
    );
  }

  if (!ACTIONS.has(input.action)) {
    return NextResponse.json({ error: "Invalid stock action." }, { status: 422 });
  }

  if (!Number.isInteger(input.quantity) || input.quantity < 0) {
    return NextResponse.json(
      { error: "Quantity must be a whole number of zero or more." },
      { status: 422 },
    );
  }

  if (input.action !== "set" && input.quantity === 0) {
    return NextResponse.json(
      { error: "Add or remove quantity must be greater than zero." },
      { status: 422 },
    );
  }

  try {
    const results = await bulkUpdateProductStock({
      ids,
      action: input.action,
      quantity: input.quantity,
    });
    return NextResponse.json({
      results,
      failed: results.filter((result) => result.error).length,
    });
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