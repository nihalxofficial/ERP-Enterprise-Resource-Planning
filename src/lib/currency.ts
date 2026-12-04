import { backendFetch } from "@/lib/core/server";

export async function getCurrencySymbol(): Promise<string> {
  const data = await backendFetch<{ currencySymbol: string }>(
    "/settings/currency",
  );
  return data.currencySymbol;
}