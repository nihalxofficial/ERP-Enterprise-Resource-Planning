import { NextResponse } from "next/server";
import { restoreProductStocks } from "@/lib/action/products";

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

  return NextResponse.json(await restoreProductStocks(items));
}