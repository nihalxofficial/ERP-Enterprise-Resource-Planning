import { backendFetch } from "@/lib/core/server";

export type BackupFrequency = "off" | "daily" | "weekly";

export interface BackupSummary {
  id: number;
  fileName: string;
  trigger: string;
  status: string;
  size: number;
  recordCount: number;
  error: string | null;
  createdAt: string;
  hasPayload: boolean;
}

export interface BackupScheduleConfig {
  frequency: BackupFrequency;
  retention: number;
  time: string;
  timeZone: string;
  lastScheduledAt: string | null;
}

export interface BackupsPageData {
  backups: BackupSummary[];
  schedule: BackupScheduleConfig;
}

export async function getBackupsData(): Promise<BackupsPageData> {
  return backendFetch<BackupsPageData>("/backups");
}
