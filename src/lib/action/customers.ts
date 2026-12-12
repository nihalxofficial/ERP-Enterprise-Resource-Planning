"use server";

import { backendFetch, backendMutation } from "@/lib/core/server";
import type { CustomerAssignmentView } from "@/types";

export async function assignCustomer(input: {
  customerKey: string;
  customerName?: string;
  assigneeId: string;
  assigneeName?: string;
  note?: string;
}) {
  return backendMutation("/customers/assign", input, "POST");
}

export async function bulkAssignCustomers(input: {
  items: Array<{ customerKey: string; customerName?: string }>;
  assigneeId: string;
  assigneeName?: string;
  note?: string;
}): Promise<Array<{ customerKey: string; ok: boolean; reason?: string }>> {
  return backendMutation("/customers/assign/bulk", input, "POST");
}

export async function getCustomerAssignments(): Promise<
  CustomerAssignmentView[]
> {
  return backendFetch<CustomerAssignmentView[]>("/customers/assignments");
}

export async function updateCustomerAssignmentStatus(
  id: number,
  status: string,
) {
  return backendMutation(`/customers/assignments/${id}`, { status }, "PATCH");
}
