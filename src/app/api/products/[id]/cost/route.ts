import { NextResponse } from "next/server";
import { saveProductCost } from "@/lib/action/products";
import { getProductCost } from "@/lib/api/products";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  try {
    return NextResponse.json(await getProductCost(id));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Cost could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
  }

  let body: { cost?: number; note?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const cost = Number(body.cost);

  if (!Number.isFinite(cost) || cost < 0) {
    return NextResponse.json({ error: "Invalid cost." }, { status: 422 });
  }

  try {
    return NextResponse.json(await saveProductCost(id, cost, body.note));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Cost could not be saved.",
      },
      { status: 502 },
    );
  }
}