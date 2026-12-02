import { NextResponse } from "next/server";
import { updateProduct } from "@/lib/api/woocommerce";
import type {
  ProductBulkStatusInput,
  ProductBulkStatusResult,
  WooProductStatus,
} from "@/types";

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

  const result: ProductBulkStatusResult = { updated: [], failed: [] };

  await Promise.all(
    ids.map(async (id) => {
      try {
        await updateProduct(id, { status: input.status });
        result.updated.push(id);
      } catch (error) {
        result.failed.push({
          id,
          error:
            error instanceof Error
              ? error.message
              : "Product could not be updated.",
        });
      }
    }),
  );

  result.updated.sort((a, b) => a - b);
  result.failed.sort((a, b) => a.id - b.id);

  return NextResponse.json(result);
}