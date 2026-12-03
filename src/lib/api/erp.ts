import { serverFetch, serverMutation } from "@/lib/core/server";

const baseUrl = (process.env.ERP_SERVER_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  "",
);

interface Envelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export async function erpFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await serverFetch<Envelope<T>>(`${baseUrl}${path}`, init);
  return response.data;
}

export async function erpMutation<T>(
  path: string,
  data: unknown,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "POST",
): Promise<T> {
  const response = await serverMutation<Envelope<T>>(
    `${baseUrl}${path}`,
    data,
    method,
  );
  return response.data;
}