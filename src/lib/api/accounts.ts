import { backendFetch } from "@/lib/core/server";
import type {
  AccountsData,
  AccountsPaymentDetail,
  AccountsRangeKey,
} from "@/types";

function normalizeRange(value?: string | string[]): AccountsRangeKey {
  const raw = Array.isArray(value) ? value[0] : value;
  if (
    raw === "today" ||
    raw === "7days" ||
    raw === "30days" ||
    raw === "90days" ||
    raw === "6months" ||
    raw === "1year" ||
    raw === "all"
  ) {
    return raw;
  }
  return "30days";
}

export async function getAccountsData(
  rangeValue?: string | string[],
  pageValue?: string | string[],
): Promise<AccountsData> {
  const range = normalizeRange(rangeValue);
  const pageNumber = Number(Array.isArray(pageValue) ? pageValue[0] : pageValue);
  const query = new URLSearchParams({ range });
  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    query.set("page", String(pageNumber));
  }
  return backendFetch<AccountsData>(`/accounts?${query.toString()}`);
}

export async function getPaymentDetail(
  paymentId: string,
): Promise<AccountsPaymentDetail> {
  return backendFetch<AccountsPaymentDetail>(
    `/accounts/payments/${encodeURIComponent(paymentId)}`,
  );
}
