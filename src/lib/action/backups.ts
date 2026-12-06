"use server";

import { revalidatePath } from "next/cache";
import { backendFetch, backendMutation } from "@/lib/core/server";
import type {
  BackupFrequency,
  BackupScheduleConfig,
  BackupSummary,
} from "@/lib/api/backups";

function revalidateAll() {
  revalidatePath("/settings/backup");
  revalidatePath("/settings/stores");
  revalidatePath("/settings/permissions");
  revalidatePath("/settings/activity");
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/accounts");
  revalidatePath("/employees");
}

export async function runBackup(): Promise<BackupSummary> {
  const result = await backendMutation<BackupSummary>("/backups", {}, "POST");
  revalidatePath("/settings/backup");
  return result;
}

export async function updateBackupSchedule(input: {
  frequency: BackupFrequency;
  retention: number;
}): Promise<BackupScheduleConfig> {
  const result = await backendMutation<BackupScheduleConfig>(
    "/backups/schedule",
    input,
    "PATCH",
  );
  revalidatePath("/settings/backup");
  return result;
}

export async function downloadBackup(id: number): Promise<{
  fileName: string;
  content: string;
  size: number;
}> {
  return backendFetch<{
    fileName: string;
    content: string;
    size: number;
  }>(`/backups/${id}/download`);
}

export async function restoreBackupById(
  id: number,
): Promise<{ restoredRecords: number }> {
  const result = await backendMutation<{ restoredRecords: number }>(
    `/backups/${id}/restore`,
    {},
    "POST",
  );
  revalidateAll();
  return result;
}

export async function restoreBackupFromJson(
  snapshot: unknown,
): Promise<{ restoredRecords: number }> {
  const result = await backendMutation<{ restoredRecords: number }>(
    "/backups/restore-file",
    snapshot,
    "POST",
  );
  revalidateAll();
  return result;
}

export async function deleteBackup(
  id: number,
): Promise<{ deleted: true; id: number }> {
  const result = await backendMutation<{ deleted: true; id: number }>(
    `/backups/${id}`,
    null,
    "DELETE",
  );
  revalidatePath("/settings/backup");
  return result;
}
