import { NextResponse } from "next/server";
import { createOrderNote } from "@/lib/api/woocommerce";
import type { OrderNoteInput } from "@/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid order id." }, { status: 400 });
  }

  let input: OrderNoteInput;

  try {
    input = (await request.json()) as OrderNoteInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!input.note?.trim()) {
    return NextResponse.json({ error: "Note is required." }, { status: 422 });
  }

  try {
    const note = await createOrderNote(id, {
      note: input.note.trim(),
      customerNote: Boolean(input.customerNote),
    });
    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Note could not be added.",
      },
      { status: 502 },
    );
  }
}
