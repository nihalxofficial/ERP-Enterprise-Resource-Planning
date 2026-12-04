import { backendFetch } from "@/lib/core/server";
import type { RemindersData } from "@/types";

export async function getReminders(): Promise<RemindersData> {
  return backendFetch<RemindersData>("/reminders");
}