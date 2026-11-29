// Server-only HTTP helpers. All requests bypass the Next.js data cache.

export async function serverFetch<T>(
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const data = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String(data.message)
        : "";
    throw new Error(`HTTP ${response.status}${message ? `: ${message}` : ""}`);
  }

  return data as T;
}

// Same reusable mutation helper as the reference pattern.
// Phase 2 only performs reads, so this is not used by the dashboard yet.
export async function serverMutation<T>(
  url: string,
  data: unknown = null,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST",
): Promise<T> {
  return serverFetch<T>(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data === null ? undefined : JSON.stringify(data),
  });
}
