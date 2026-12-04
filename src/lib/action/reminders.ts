"use server";

import { backendMutation } from "@/lib/core/server";
import type { ReminderCreateInput, ReminderItem } from "@/types";

export async function createReminder(
  input: ReminderCreateInput,
): Promise<{ item: ReminderItem }> {
  return backendMutation("/reminders", input, "POST");
}

export async function updateReminderStatus(
  id: number,
  status: ReminderItem["status"],
): Promise<{ id: number; status: ReminderItem["status"] }> {
  return backendMutation(`/reminders/${id}`, { status }, "PATCH");
}

export async function deleteReminder(
  id: number,
): Promise<{ deleted: boolean; id: number }> {
  return backendMutation(`/reminders/${id}`, null, "DELETE");
}