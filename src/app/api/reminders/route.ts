import { NextResponse } from "next/server";
import { createReminder } from "@/lib/action/reminders";
import { getReminders } from "@/lib/api/reminders";

export async function GET() {
  try {
    return NextResponse.json(await getReminders());
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Reminders could not be loaded.",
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
    return NextResponse.json(await createReminder(body), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Reminder could not be created.",
      },
      { status: 502 },
    );
  }
}