import { backendFetch } from "@/lib/core/server";
import type { AccountsData, AccountsRangeKey } from "@/types";

function normalizeRange(value?: string | string[]): AccountsRangeKey {
  const raw = Array.isArray(value) ? value[0] : value;
  if (
    raw === "7days" ||
    raw === "30days" ||
    raw === "90days" ||
    raw === "6months" ||
    raw === "1year"
  ) {
    return raw;
  }
  return "30days";
}

export async function getAccountsData(
  rangeValue?: string | string[],
): Promise<AccountsData> {
  const range = normalizeRange(rangeValue);
  return backendFetch<AccountsData>(`/accounts?range=${encodeURIComponent(range)}`);
}
