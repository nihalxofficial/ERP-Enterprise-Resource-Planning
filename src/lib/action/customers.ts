"use server";

import { backendFetch, backendMutation } from "@/lib/core/server";
import type {
  CustomerAssignmentPageData,
  CustomerAssignmentView,
} from "@/types";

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

export async function getCustomerAssignmentsPage(params: {
  q?: string;
  status?: string;
  sort?: string;
  range?: string;
  page?: number;
  perPage?: number;
}): Promise<CustomerAssignmentPageData> {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  query.set("status", params.status ?? "any");
  query.set("sort", params.sort ?? "created-desc");
  query.set("range", params.range ?? "all");
  query.set("page", String(params.page ?? 1));
  query.set("perPage", String(params.perPage ?? 20));
  return backendFetch<CustomerAssignmentPageData>(
    `/customers/assignments/page?${query.toString()}`,
  );
}

export async function updateCustomerAssignmentStatus(
  id: number,
  status: string,
) {
  return backendMutation(`/customers/assignments/${id}`, { status }, "PATCH");
}

