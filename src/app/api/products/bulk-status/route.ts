import { NextResponse } from "next/server";
import { bulkUpdateProductStatus } from "@/lib/action/products";
import type { ProductBulkStatusInput, WooProductStatus } from "@/types";

const STATUSES = new Set<WooProductStatus>([
  "publish",
  "draft",
  "pending",
  "private",
]);

export async function POST(request: Request) {
  let input: ProductBulkStatusInput;

  try {
    input = (await request.json()) as ProductBulkStatusInput;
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

  if (!STATUSES.has(input.status)) {
    return NextResponse.json(
      { error: "Invalid product status." },
      { status: 422 },
    );
  }

  return NextResponse.json(
    await bulkUpdateProductStatus(ids, input.status),
  );
}