"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Plus, RefreshCw, Search } from "lucide-react";
import OrderStats from "./OrderStats";
import OrdersTable from "./OrdersTable";
import OrderDetailDialog from "./OrderDetailDialog";
import OrderEditDialog from "./OrderEditDialog";
import type {
  DashboardRangeKey,
  OrderDetail,
  OrderListFilters,
  OrderListPageData,
} from "@/types";

const RANGE_OPTIONS: Array<{ key: DashboardRangeKey; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7days", label: "7D" },
  { key: "30days", label: "30D" },
  { key: "6months", label: "6M" },
  { key: "1year", label: "1Y" },
  { key: "all", label: "All" },
];

const STATUS_FILTERS = [
  { value: "any", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "on-hold", label: "On hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
];

function buildQuery(filters: OrderListFilters): string {
  const params = new URLSearchParams();

  if (filters.status !== "any") {
    params.set("status", filters.status);
  }
  if (filters.search) {
    params.set("q", filters.search);
  }
  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }
  params.set("range", filters.range);

  return params.toString();
}

function RangeSelector({
  activeKey,
  onChange,
  disabled,
}: {
  activeKey: DashboardRangeKey;
  onChange: (key: DashboardRangeKey) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
      {RANGE_OPTIONS.map((option) => (
        <button
          key={option.key}
          type="button"
          onClick={() => onChange(option.key)}
          disabled={disabled}
          className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
            disabled ? "cursor-wait opacity-60" : "cursor-pointer"
          } ${
            activeKey === option.key
              ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function OrdersView({
  initialData,
}: {
  initialData: OrderListPageData;
}) {
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState(initialData.filters);
  const [search, setSearch] = useState(initialData.filters.search);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editOrder, setEditOrder] = useState<OrderDetail | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const load = async (next: OrderListFilters) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/orders?${buildQuery(next)}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as OrderListPageData & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Orders could not be loaded.");
      }

      setData(payload);
      setFilters(payload.filters);
      setSearch(payload.filters.search);
      window.history.replaceState(
        null,
        "",
        `/orders${buildQuery(payload.filters) ? `?${buildQuery(payload.filters)}` : ""}`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Orders could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  };

  const changeRange = (range: DashboardRangeKey) => {
    load({ ...filters, range, page: 1 });
  };

  const changeStatus = (status: string) => {
    load({ ...filters, status, page: 1 });
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    load({ ...filters, search: search.trim(), page: 1 });
  };

  const changePage = (page: number) => {
    if (page < 1) {
      return;
    }
    load({ ...filters, page });
  };

  const openDetail = async (id: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetail(null);

    try {
      const response = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      const payload = (await response.json()) as OrderDetail & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Order could not be loaded.");
      }

      setDetail(payload);
    } catch (requestError) {
      setDetailOpen(false);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order could not be loaded.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const openEdit = async (id: number) => {
    setEditOpen(true);
    setEditLoading(true);
    setEditOrder(null);

    try {
      const response = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      const payload = (await response.json()) as OrderDetail & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Order could not be loaded.");
      }

      setEditOrder(payload);
    } catch (requestError) {
      setEditOpen(false);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order could not be loaded.",
      );
    } finally {
      setEditLoading(false);
    }
  };

  const deleteOrder = async (id: number) => {
    const confirmed = window.confirm(
      `Delete order #${id}? This removes it from WooCommerce.`,
    );

    if (!confirmed) {
      return;
    }

    setError("");

    try {
      const response = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Order could not be deleted.");
      }

      if (detail?.id === id) {
        setDetailOpen(false);
        setDetail(null);
      }
      await load(filters);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order could not be deleted.",
      );
    }
  };

  const refreshDetail = async (id: number) => {
    try {
      const response = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      if (response.ok) {
        setDetail((await response.json()) as OrderDetail);
      }
    } catch {
      // Keep the last detail view if the note refresh fails.
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Orders
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Live WooCommerce orders · {data.stats.rangeLabel} · updated{" "}
            {data.stats.updatedAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <RangeSelector
            activeKey={filters.range}
            onChange={changeRange}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => load(filters)}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {loading ? "Loading" : "Refresh"}
          </button>
          <Link
            href="/orders/add"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-[11px] font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            New order
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[11px] text-rose-700">
          {error}
        </div>
      )}

      {data.warnings.length > 0 && (
        <details className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <summary className="cursor-pointer list-none text-[11px] font-semibold text-amber-800">
            Some order data could not be loaded ({data.warnings.length})
          </summary>
          <ul className="mt-2 space-y-1 border-t border-amber-200 pt-2 text-[11px] text-amber-700">
            {data.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </details>
      )}

      <OrderStats stats={data.stats} currencySymbol={data.currencySymbol} />

      <section className="space-y-3" aria-labelledby="all-orders-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-indigo-500" />
            <h2
              id="all-orders-heading"
              className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500"
            >
              All Orders
            </h2>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <form onSubmit={submitSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order or customer…"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-16 text-[12px] text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10 sm:w-64"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer rounded-md bg-slate-900 px-2 py-1 text-[10px] font-bold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                Search
              </button>
            </form>

            <select
              value={filters.status}
              onChange={(event) => changeStatus(event.target.value)}
              disabled={loading}
              className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-medium text-slate-700 shadow-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-500/10"
              aria-label="Filter by status"
            >
              {STATUS_FILTERS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <OrdersTable
          orders={data.orders}
          currencySymbol={data.currencySymbol}
          loading={loading}
          page={data.page}
          hasMore={data.hasMore}
          onPageChange={changePage}
          onView={openDetail}
          onEdit={openEdit}
          onDelete={deleteOrder}
        />
      </section>

      <OrderDetailDialog
        key={detail?.id ?? "detail-empty"}
        open={detailOpen}
        order={detail}
        loading={detailLoading}
        onClose={() => {
          setDetailOpen(false);
          setDetail(null);
        }}
        onUpdated={() => {
          if (detail) {
            refreshDetail(detail.id);
          }
          load(filters);
        }}
      />

      <OrderEditDialog
        key={editOrder?.id ?? "edit-empty"}
        open={editOpen}
        order={editOrder}
        loading={editLoading}
        onClose={() => {
          setEditOpen(false);
          setEditOrder(null);
        }}
        onSaved={() => {
          setEditOpen(false);
          setEditOrder(null);
          load(filters);
        }}
      />
    </div>
  );
}
