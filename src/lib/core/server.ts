// Server-only HTTP helpers. All requests bypass the Next.js data cache.

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createSafeError } from "@/lib/core/errors";
import { getToken } from "@/lib/core/session";

// The Woo store chosen in the navbar, forwarded so Express resolves that store.
async function selectedStoreId(): Promise<string | null> {
  try {
    const jar = await cookies();
    const value = jar.get("woo_store")?.value;
    return value && /^\d+$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

function messageFrom(data: unknown): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const primary = [record.error, record.message, record.details].find(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    );
    if (primary) return primary;
  }
  return "";
}

async function serverFetch<T>(
  url: string,
  init: RequestInit = {},
  requireAuth = false,
  redirectOnForbidden = true,
  timeoutMs = 35_000,
): Promise<T> {
  const headers = new Headers(init.headers);

  if (requireAuth) {
    const token = await getToken();
    if (!token) redirect("/auth/login");
    headers.set("Authorization", `Bearer ${token}`);
  }

  const storeId = await selectedStoreId();
  if (storeId) headers.set("x-woo-store", storeId);

  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (response.status === 401) redirect("/auth/login");
  if (response.status === 403 && redirectOnForbidden) redirect("/unauthorized");

  const data = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const message = messageFrom(data);
    const error = createSafeError(
      message || `Request failed (HTTP ${response.status}).`,
      data,
    );
    error.status = response.status;
    throw error;
  }

  return data as T;
}

async function serverMutation<T>(
  url: string,
  data: unknown = null,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST",
  requireAuth = true,
  timeoutMs = 35_000,
): Promise<T> {
  return serverFetch<T>(
    url,
    {
      method,
      headers: { "Content-Type": "application/json" },
      body: data === null ? undefined : JSON.stringify(data),
    },
    requireAuth,
    false,
    timeoutMs,
  );
}

function erpServerUrl(path: string): string {
  const raw = (process.env.ERP_SERVER_URL ?? "http://localhost:5000")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${raw}/api${cleanPath}`;
}

export async function backendFetch<T>(
  path: string,
  init: RequestInit = {},
  requireAuth = true,
  redirectOnForbidden = true,
): Promise<T> {
  const response = await serverFetch<{ success: boolean; data: T }>(
    erpServerUrl(path),
    init,
    requireAuth,
    redirectOnForbidden,
  );
  return response.data;
}

export async function backendMutation<T>(
  path: string,
  data: unknown = null,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST",
  timeoutMs = 35_000,
): Promise<T> {
  const response = await serverMutation<{ success: boolean; data: T }>(
    erpServerUrl(path),
    data,
    method,
    true,
    timeoutMs,
  );
  return response.data;
}

// Like backendMutation, but returns the outcome instead of throwing on an
// expected non-OK response, so a caller can branch on a structured `code`
// (for example a confirmation gate) before deciding to surface an error.
export async function backendMutationOutcome<T>(
  path: string,
  data: unknown = null,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST",
): Promise<
  | { ok: true; data: T }
  | {
      ok: false;
      status: number;
      message: string;
      code?: string;
      field?: string;
    }
> {
  const token = await getToken();
  if (!token) redirect("/auth/login");

  const storeId = await selectedStoreId();

  const response = await fetch(erpServerUrl(path), {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(storeId ? { "x-woo-store": storeId } : {}),
    },
    body: data === null ? undefined : JSON.stringify(data),
    cache: "no-store",
    signal: AbortSignal.timeout(35_000),
  });

  if (response.status === 401) redirect("/auth/login");

  const payload = (await response.json().catch(() => null)) as unknown;
  const record =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : {};

  if (response.ok) {
    return { ok: true, data: record.data as T };
  }

  const details =
    record.details && typeof record.details === "object"
      ? (record.details as Record<string, unknown>)
      : {};

  return {
    ok: false,
    status: response.status,
    message:
      messageFrom(record) || `Request failed (HTTP ${response.status}).`,
    code: typeof details.code === "string" ? details.code : undefined,
    field: typeof details.field === "string" ? details.field : undefined,
  };
}