"use server";

import { backendFetch } from "@/lib/core/server";
import { createSafeError } from "@/lib/core/errors";
import {
  buildDuplicatePurchaseCheck,
  buildDuplicateSearchTerms,
  emptyDuplicateCheck,
  isBookableForDuplicateCheck,
  isCountablePurchaseStatus,
  isSameCustomer,
  isWithinDuplicateWindow,
  orderCustomerName,
  type DuplicateCandidate,
} from "@/lib/duplicate-purchase";
import type {
  DuplicatePurchaseCheck,
  OrderDetail,
  OrderListItem,
  OrderListPageData,
} from "@/types";

const MAX_CANDIDATE_ORDERS = 20;
const MAX_SEARCH_PAGES = 5;

function checkErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : "Duplicate purchase check failed.";
}

function baseFromDetail(detail: OrderDetail): Partial<DuplicatePurchaseCheck> {
  return {
    orderNumber: detail.number || String(detail.id),
    customerName: orderCustomerName(detail),
    phone: String(detail.phone ?? "").trim(),
    email: String(detail.email ?? "").trim().toLowerCase(),
  };
}

export async function checkRecentDuplicateOrders(
  orderIds: number[],
  options?: { ignoreBookingState?: boolean },
): Promise<DuplicatePurchaseCheck[]> {
  const unique = Array.from(
    new Set(orderIds.filter((id) => Number.isInteger(id) && id > 0)),
  );
  if (unique.length === 0) return [];

  const now = Date.now();
  const detailCache = new Map<number, Promise<OrderDetail>>();
  const searchCache = new Map<string, Promise<OrderListItem[]>>();

  const getDetail = (id: number): Promise<OrderDetail> => {
    const cached = detailCache.get(id);
    if (cached) return cached;
    const pending = backendFetch<OrderDetail>(
      `/orders/${id}`,
      {},
      true,
      false,
    );
    detailCache.set(id, pending);
    return pending;
  };

  const searchOrders = (term: string): Promise<OrderListItem[]> => {
    const key = term.trim().toLowerCase();
    const cached = searchCache.get(key);
    if (cached) return cached;

    const pending = (async () => {
      const loadPage = (page: number) => {
        const query = new URLSearchParams({
          status: "any",
          range: "7days",
          q: term,
          page: String(page),
          sort: "date-desc",
        });
        return backendFetch<OrderListPageData>(
          `/orders?${query.toString()}`,
          {},
          true,
          false,
        );
      };

      const first = await loadPage(1);
      const extraPages = Math.min(
        Math.max(first.totalPages || 1, 1),
        MAX_SEARCH_PAGES,
      );
      const pages = [first];
      if (extraPages > 1) {
        const extra = await Promise.all(
          Array.from({ length: extraPages - 1 }, (_, index) =>
            loadPage(index + 2).catch(() => null),
          ),
        );
        for (const pageData of extra) {
          if (pageData) pages.push(pageData);
        }
      }

      const merged = new Map<number, OrderListItem>();
      for (const pageData of pages) {
        for (const item of pageData.orders ?? []) {
          if (!merged.has(item.id)) merged.set(item.id, item);
        }
      }
      return Array.from(merged.values());
    })();

    searchCache.set(key, pending);
    return pending;
  };

  const checkOne = async (id: number): Promise<DuplicatePurchaseCheck> => {
    let detail: OrderDetail;
    try {
      detail = await getDetail(id);
    } catch (error) {
      return emptyDuplicateCheck(id, { checkError: checkErrorMessage(error) });
    }

    const base = baseFromDetail(detail);
    if (
      !isBookableForDuplicateCheck(detail, Boolean(options?.ignoreBookingState))
    ) {
      return emptyDuplicateCheck(id, base);
    }

    const terms = buildDuplicateSearchTerms(detail);
    if (terms.length === 0) return emptyDuplicateCheck(id, base);

    const candidateMap = new Map<number, OrderListItem>();
    let searchError = "";

    for (const term of terms) {
      try {
        const rows = await searchOrders(term);
        for (const row of rows) {
          if (row.id === id) continue;
          if (!isCountablePurchaseStatus(row.status)) continue;
          if (!isWithinDuplicateWindow(row.date, now)) continue;
          if (!isSameCustomer(detail, row)) continue;
          if (!candidateMap.has(row.id)) candidateMap.set(row.id, row);
        }
      } catch (error) {
        if (!searchError) searchError = checkErrorMessage(error);
      }

      // WooCommerce search can match phone, email or name depending on store
      // settings. Stop after the first term that actually finds this customer.
      if (candidateMap.size > 0) break;
    }

    if (candidateMap.size === 0) {
      return emptyDuplicateCheck(id, {
        ...base,
        checkError: searchError || undefined,
      });
    }

    const candidates = Array.from(candidateMap.values())
      .sort(
        (left, right) =>
          new Date(right.date).getTime() - new Date(left.date).getTime(),
      )
      .slice(0, MAX_CANDIDATE_ORDERS);

    const resolved = await Promise.all(
      candidates.map(async (row): Promise<DuplicateCandidate | null> => {
        try {
          const candidateDetail = await getDetail(row.id);
          return { listItem: row, detail: candidateDetail };
        } catch {
          return null;
        }
      }),
    );

    return buildDuplicatePurchaseCheck(
      detail,
      resolved.filter(
        (candidate): candidate is DuplicateCandidate => candidate !== null,
      ),
      now,
    );
  };

  try {
    return await Promise.all(unique.map(checkOne));
  } catch (error) {
    throw createSafeError(checkErrorMessage(error));
  }
}
