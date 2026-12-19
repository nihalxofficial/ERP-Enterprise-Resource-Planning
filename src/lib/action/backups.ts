"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { backendFetch, backendMutation } from "@/lib/core/server";
import { createSafeError } from "@/lib/core/errors";
import { getUserSession } from "@/lib/core/session";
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
  const result = await backendMutation<BackupSummary>(
    "/backups",
    {},
    "POST",
    120_000,
  );
  revalidatePath("/settings/backup");
  return result;
}

export async function updateBackupSchedule(input: {
  frequency: BackupFrequency;
  retention: number;
  time: string;
}): Promise<BackupScheduleConfig> {
  const result = await backendMutation<BackupScheduleConfig>(
    "/backups/schedule",
    input,
    "PATCH",
  );
  revalidatePath("/settings/backup");
  return result;
}

export async function downloadBackup(
  id: number,
  password: string,
): Promise<{
  fileName: string;
  content: string;
  size: number;
}> {
  const user = await getUserSession();
  if (!user?.email) {
    throw createSafeError("Authentication required.");
  }

  try {
    await auth.api.signInEmail({
      body: { email: user.email, password },
    });
  } catch {
    throw createSafeError("Incorrect password. Please try again.");
  }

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
    300_000,
  );
  revalidateAll();
  return result;
}

export async function restoreBackupFromJson(
  content: string,
): Promise<{ restoredRecords: number }> {
  const result = await backendMutation<{ restoredRecords: number }>(
    "/backups/restore-file",
    { content },
    "POST",
    300_000,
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
