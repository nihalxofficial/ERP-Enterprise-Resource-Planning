import { NextResponse } from "next/server";
import {
  deleteReminder,
  updateReminderStatus,
} from "@/lib/action/reminders";
import type { ReminderItem } from "@/types";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid reminder id." }, { status: 400 });
  }

  let body: { status?: ReminderItem["status"] };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.status) {
    return NextResponse.json({ error: "Status is required." }, { status: 422 });
  }

  try {
    return NextResponse.json(await updateReminderStatus(id, body.status));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Reminder could not be updated.",
      },
      { status: 502 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);

  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid reminder id." }, { status: 400 });
  }

  try {
    return NextResponse.json(await deleteReminder(id));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Reminder could not be deleted.",
      },
      { status: 502 },
    );
  }
}