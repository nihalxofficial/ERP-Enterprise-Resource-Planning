import { backendFetch } from "@/lib/core/server";

export interface SettingsPayload {
  settings: Record<string, string>;
  dbConnected: boolean;
}

export async function getSettings(): Promise<SettingsPayload> {
  return backendFetch<SettingsPayload>("/settings");
}
