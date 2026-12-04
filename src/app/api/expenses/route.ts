import { NextResponse } from "next/server";
import { createExpense } from "@/lib/action/expenses";
import { getExpenses } from "@/lib/api/expenses";

export async function GET() {
  try {
    return NextResponse.json(await getExpenses());
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Expenses could not be loaded.",
      },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  try {
    return NextResponse.json(await createExpense(body), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Expense could not be created.",
      },
      { status: 502 },
    );
  }
}