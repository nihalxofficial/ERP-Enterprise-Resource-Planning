"use server";

import { revalidatePath } from "next/cache";
import { backendMutation } from "@/lib/core/server";
import type { StoreIntegrationItem } from "@/lib/api/stores";

export interface StoreUpsertInput {
  name?: string;
  domain?: string;
  currency?: string;
  currencySymbol?: string;
  timeZone?: string;
  isActive?: boolean;
  woocommerce?: {
    domain?: string;
    consumerKey?: string;
    consumerSecret?: string;
    webhookSecret?: string;
    enabled?: boolean;
  };
  steadfast?: {
    apiKey?: string;
    secretKey?: string;
    baseUrl?: string;
    autoBook?: boolean;
    enabled?: boolean;
  };
}

export interface ConnectionTestResult {
  ok: boolean;
  status: string;
  latencyMs: number;
  balance?: number | null;
  message: string;
  checkedAt: string;
}

function revalidateStorePaths() {
  revalidatePath("/settings/stores");
  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/orders");
  revalidatePath("/products");
  revalidatePath("/courier");
}

export async function createStore(
  input: StoreUpsertInput & { name: string },
): Promise<StoreIntegrationItem> {
  const result = await backendMutation<StoreIntegrationItem>(
    "/stores",
    input,
    "POST",
  );
  revalidateStorePaths();
  return result;
}

export async function updateStore(
  id: number,
  input: StoreUpsertInput,
): Promise<StoreIntegrationItem> {
  const result = await backendMutation<StoreIntegrationItem>(
    `/stores/${id}`,
    input,
    "PATCH",
  );
  revalidateStorePaths();
  return result;
}

export async function deleteStore(
  id: number,
): Promise<{ deleted: true; id: number }> {
  const result = await backendMutation<{ deleted: true; id: number }>(
    `/stores/${id}`,
    null,
    "DELETE",
  );
  revalidateStorePaths();
  return result;
}

export async function activateStore(id: number): Promise<StoreIntegrationItem> {
  const result = await backendMutation<StoreIntegrationItem>(
    `/stores/${id}/activate`,
    {},
    "POST",
  );
  revalidateStorePaths();
  return result;
}

export async function testWooCommerceConnection(
  id: number,
): Promise<ConnectionTestResult> {
  const result = await backendMutation<ConnectionTestResult>(
    `/stores/${id}/woocommerce/test`,
    {},
    "POST",
  );
  revalidatePath("/settings/stores");
  return result;
}

export async function disconnectWooCommerce(
  id: number,
  clearCredentials = false,
): Promise<StoreIntegrationItem> {
  const result = await backendMutation<StoreIntegrationItem>(
    `/stores/${id}/woocommerce/disconnect`,
    { clearCredentials },
    "POST",
  );
  revalidateStorePaths();
  return result;
}

export async function testSteadfastConnection(
  id: number,
): Promise<ConnectionTestResult> {
  const result = await backendMutation<ConnectionTestResult>(
    `/stores/${id}/steadfast/test`,
    {},
    "POST",
  );
  revalidatePath("/settings/stores");
  return result;
}

export async function disconnectSteadfast(
  id: number,
  clearCredentials = false,
): Promise<StoreIntegrationItem> {
  const result = await backendMutation<StoreIntegrationItem>(
    `/stores/${id}/steadfast/disconnect`,
    { clearCredentials },
    "POST",
  );
  revalidateStorePaths();
  return result;
}
