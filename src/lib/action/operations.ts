"use server";

import { revalidatePath } from "next/cache";
import {
  getOrderActivity,
  getOrderAssignments,
} from "@/lib/api/operations";
import { backendFetch, backendMutation } from "@/lib/core/server";
import { requireAuth } from "@/lib/core/session";
import type {
  OrderActivity,
  OrderAssignment,
  UserRole,
} from "@/types";

export async function loadOrderOperations(orderId: number): Promise<{
  assignments: OrderAssignment[];
  activity: OrderActivity[];
}> {
  await requireAuth("admin", "employee");
  const [assignments, activity] = await Promise.all([
    getOrderAssignments(orderId),
    getOrderActivity(orderId),
  ]);
  return { assignments, activity };
}

export async function createOrderAssignment(input: {
  orderId: number;
  assigneeId: string;
  assigneeName?: string;
  note?: string;
}): Promise<OrderAssignment> {
  const actor = await requireAuth("admin", "employee");
  return backendMutation<OrderAssignment>(
    `/orders/${input.orderId}/assignments`,
    {
      ...input,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
    },
    "POST",
  );
}

export async function updateOrderAssignment(input: {
  orderId: number;
  assignmentId: number;
  status: string;
}): Promise<OrderAssignment> {
  const actor = await requireAuth("admin", "employee");
  return backendMutation<OrderAssignment>(
    `/orders/${input.orderId}/assignments/${input.assignmentId}`,
    { status: input.status, actorId: actor.id, actorName: actor.name, actorRole: actor.role },
    "PATCH",
  );
}

export async function deleteOrderAssignment(input: {
  orderId: number;
  assignmentId: number;
}): Promise<{ deleted: boolean; id: number }> {
  const actor = await requireAuth("admin", "employee");
  return backendMutation(
    `/orders/${input.orderId}/assignments/${input.assignmentId}`,
    { actorId: actor.id, actorName: actor.name, actorRole: actor.role },
    "DELETE",
  );
}

export async function loadAssignableUsers(): Promise<
  Array<{ id: string; name: string; role: UserRole }>
> {
  await requireAuth("admin", "employee");
  const data = await backendFetch<{
    users: Array<{ id: string; name: string; role: UserRole }>;
  }>("/users?perPage=100&role=employee");
  return data.users ?? [];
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

export async function createCancelRequest(input: {
  orderId?: number;
  consignmentId?: string;
  invoice?: string;
  reason: string;
  note?: string;
}) {
  const actor = await requireAuth("admin", "employee");
  const item = await backendMutation("/courier/cancel-requests", {
    ...input,
    requestedBy: actor.name,
    requestedById: actor.id,
  }, "POST");
  revalidatePath("/courier/operations");
  return item;
}

export async function updateCancelRequest(input: {
  id: number;
  status: string;
  note?: string;
}) {
  const actor = await requireAuth("admin", "employee");
  const item = await backendMutation(`/courier/cancel-requests/${input.id}`, {
    status: input.status,
    note: input.note,
    actorName: actor.name,
    actorId: actor.id,
  }, "PATCH");
  revalidatePath("/courier/operations");
  return item;
}

export async function recordCourierChange(input: {
  orderId?: number;
  consignmentId?: string;
  invoice?: string;
  type: string;
  oldValue?: string;
  newValue?: string;
  note?: string;
}) {
  const actor = await requireAuth("admin", "employee");
  const item = await backendMutation("/courier/changes", {
    ...input,
    actorId: actor.id,
    actorName: actor.name,
  }, "POST");
  revalidatePath("/courier/operations");
  return item;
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
    throw new Error("You can only check in yourself.");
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
    throw new Error("You can only check out yourself.");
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
