// Server-only HTTP helpers. All requests bypass the Next.js data cache.

import { redirect } from "next/navigation";
import { getToken } from "@/lib/core/session";

function messageFrom(data: unknown): string {
  if (data && typeof data === "object") {
    if ("error" in data) return String(data.error);
    if ("message" in data) return String(data.message);
  }
  return "";
}

async function serverFetch<T>(
  url: string,
  init: RequestInit = {},
  requireAuth = false,
  redirectOnForbidden = true,
): Promise<T> {
  const headers = new Headers(init.headers);

  if (requireAuth) {
    const token = await getToken();
    if (!token) redirect("/auth/login");
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  if (response.status === 401) redirect("/auth/login");
  if (response.status === 403 && redirectOnForbidden) redirect("/unauthorized");

  const data = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const message = messageFrom(data);
    throw new Error(`HTTP ${response.status}${message ? `: ${message}` : ""}`);
  }

  return data as T;
}

async function serverMutation<T>(
  url: string,
  data: unknown = null,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST",
  requireAuth = true,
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
): Promise<T> {
  const response = await serverFetch<{ success: boolean; data: T }>(
    erpServerUrl(path),
    init,
    requireAuth,
  );
  return response.data;
}

export async function backendMutation<T>(
  path: string,
  data: unknown = null,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST",
): Promise<T> {
  const response = await serverMutation<{ success: boolean; data: T }>(
    erpServerUrl(path),
    data,
    method,
    true,
  );
  return response.data;
}