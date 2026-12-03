import { NextResponse } from "next/server";
import {
  createSteadfastBulkOrders,
  createSteadfastOrder,
} from "@/lib/action/courier";
import type { SteadfastCreateOrderInput } from "@/types";

interface BookBody {
  items?: SteadfastCreateOrderInput[];
  invoice?: string;
  recipientName?: string;
  recipientPhone?: string;
  recipientAddress?: string;
  codAmount?: number;
  note?: string;
}

export async function POST(request: Request) {
  let body: BookBody;

  try {
    body = (await request.json()) as BookBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    if (Array.isArray(body.items)) {
      if (body.items.length === 0 || body.items.length > 500) {
        return NextResponse.json(
          { error: "Provide between 1 and 500 parcels for bulk booking." },
          { status: 422 },
        );
      }
      return NextResponse.json(await createSteadfastBulkOrders(body.items), {
        status: 201,
      });
    }

    if (
      !body.invoice?.trim() ||
      !body.recipientName?.trim() ||
      !body.recipientPhone?.trim() ||
      !body.recipientAddress?.trim()
    ) {
      return NextResponse.json(
        { error: "Invoice, recipient name, phone, and address are required." },
        { status: 422 },
      );
    }

    const codAmount = Number(body.codAmount ?? 0);
    if (!Number.isFinite(codAmount) || codAmount < 0) {
      return NextResponse.json(
        { error: "COD amount must be zero or more." },
        { status: 422 },
      );
    }

    const result = await createSteadfastOrder({
      invoice: body.invoice.trim(),
      recipientName: body.recipientName.trim(),
      recipientPhone: body.recipientPhone.trim(),
      recipientAddress: body.recipientAddress.trim(),
      codAmount,
      note: body.note?.trim(),
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Parcel could not be booked.",
      },
      { status: 502 },
    );
  }
}
