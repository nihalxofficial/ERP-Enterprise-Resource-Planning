"use server";

import { updateTag } from "next/cache";
import { backendMutation } from "@/lib/core/server";

export async function updateSettings(settings: Record<string, string>) {
  const result = await backendMutation("/settings", { settings }, "PATCH");
  updateTag("app-settings");
  return result;
}
