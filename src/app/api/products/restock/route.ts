import { NextResponse } from "next/server";
import {
  updateProductStock,
  updateProductVariationStock,
} from "@/lib/api/woocommerce";

interface RestockItem {
  productId: number;
  variationId?: number;
  quantity: number;
}

export async function POST(request: Request) {
  let body: { items?: RestockItem[] };

  try {
    body = (await request.json()) as { items?: RestockItem[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0 || items.length > 100) {
    return NextResponse.json(
      { error: "Select between 1 and 100 items to restore." },
      { status: 422 },
    );
  }

  let succeeded = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const item of items) {
    const productId = Number(item.productId);
    const qty = Number(item.quantity);
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(qty) || qty <= 0) {
      failed += 1;
      errors.push(`Invalid item #${item.productId}`);
      continue;
    }

    try {
      if (item.variationId && Number(item.variationId) > 0) {
        await updateProductVariationStock(productId, Number(item.variationId), {
          direction: "in",
          quantity: qty,
        });
      } else {
        await updateProductStock(productId, {
          direction: "in",
          quantity: qty,
        });
      }
      succeeded += 1;
    } catch (error) {
      failed += 1;
      errors.push(
        error instanceof Error ? error.message : `Product #${productId} failed`,
      );
    }
  }

  return NextResponse.json({ succeeded, failed, errors });
}
