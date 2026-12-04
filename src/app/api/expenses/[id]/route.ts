import { NextResponse } from "next/server";
import { deleteExpense } from "@/lib/action/expenses";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid expense id." }, { status: 400 });
  }

  try {
    return NextResponse.json(await deleteExpense(id));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Expense could not be deleted.",
      },
      { status: 502 },
    );
  }
}