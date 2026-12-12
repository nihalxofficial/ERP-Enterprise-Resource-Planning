"use server";

import { revalidatePath } from "next/cache";
import { createSafeError } from "@/lib/core/errors";
import { backendFetch, backendMutation } from "@/lib/core/server";
import { requireAuth } from "@/lib/core/session";

export async function exportAttendanceCsv(input: {
  from: string;
  to: string;
}): Promise<{ filename: string; csv: string }> {
  const query = new URLSearchParams({ from: input.from, to: input.to });
  return backendFetch<{ filename: string; csv: string }>(
    `/users/attendance/export?${query.toString()}`,
  );
}

export async function createCustomerNote(input: {
  customerKey: string;
  note: string;
  phone?: string;
}) {
  const actor = await requireAuth("admin", "employee");
  const note = await backendMutation(
    `/customers/${encodeURIComponent(input.customerKey)}/notes`,
    {
      note: input.note,
      phone: input.phone,
      createdBy: actor.name,
      createdById: actor.id,
    },
    "POST",
  );
  revalidatePath(`/customers/${input.customerKey}`);
  return note;
}

export async function deleteCustomerNote(input: {
  customerKey: string;
  noteId: number;
}) {
  await requireAuth("admin", "employee");
  const result = await backendMutation(
    `/customers/${encodeURIComponent(input.customerKey)}/notes/${input.noteId}`,
    undefined,
    "DELETE",
  );
  revalidatePath(`/customers/${input.customerKey}`);
  return result;
}

export async function createReceivedLog(input: {
  consignmentId?: string;
  trackingCode?: string;
  invoice?: string;
  orderId?: number;
  receiverName?: string;
  batchId?: string;
  returnCharge?: number;
  stockRestored?: boolean;
  note?: string;
}) {
  const actor = await requireAuth("admin", "employee");
  const item = await backendMutation("/courier/received", {
    ...input,
    scannedBy: actor.name,
    scannedById: actor.id,
  }, "POST");
  revalidatePath("/courier/operations");
  revalidatePath("/accounts/expenses");
  return item;
}

export async function createEmployeeTask(input: {
  userId: string;
  title: string;
  detail?: string;
  orderId?: number;
  dueAt?: string;
}) {
  const actor = await requireAuth("admin");
  const task = await backendMutation("/users/tasks", {
    ...input,
    createdBy: actor.name,
    createdById: actor.id,
    createdByRole: actor.role,
  }, "POST");
  revalidatePath("/employees/tasks");
  return task;
}

export async function updateEmployeeTaskStatus(input: {
  id: number;
  status: string;
}) {
  await requireAuth("admin", "employee");
  const task = await backendMutation(`/users/tasks/${input.id}/status`, {
    status: input.status,
  }, "PATCH");
  revalidatePath("/employees/tasks");
  return task;
}

export async function checkIn(userId?: string) {
  const actor = await requireAuth("admin", "employee");
  const targetId = userId || actor.id;
  if (targetId !== actor.id && actor.role !== "admin") {
    throw createSafeError("You can only check in yourself.");
  }
  const record = await backendMutation(
    "/users/attendance/check-in",
    { userId: targetId },
    "POST",
  );
  revalidatePath("/employees/attendance");
  return record;
}

export async function checkOut(userId?: string) {
  const actor = await requireAuth("admin", "employee");
  const targetId = userId || actor.id;
  if (targetId !== actor.id && actor.role !== "admin") {
    throw createSafeError("You can only check out yourself.");
  }
  const record = await backendMutation(
    "/users/attendance/check-out",
    { userId: targetId },
    "POST",
  );
  revalidatePath("/employees/attendance");
  return record;
}

export async function updateEmployeeDetails(input: {
  id: string;
  name?: string;
  phone?: string;
  department?: string;
  designation?: string;
  employeeCode?: string;
  status?: string;
}) {
  const actor = await requireAuth("admin");
  const user = await backendMutation(`/users/${input.id}`, {
    ...input,
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
  }, "PATCH");
  revalidatePath("/employees");
  return user;
}
