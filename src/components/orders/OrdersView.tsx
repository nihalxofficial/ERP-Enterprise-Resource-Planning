"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchField } from "@heroui/react";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import DbNotice from "@/components/ui/DbNotice";
import FilterSelect from "@/components/ui/FilterSelect";
import DeleteDialog from "@/components/ui/DeleteDialog";
import OrderStats from "./OrderStats";
import OrdersTable from "./OrdersTable";
import OrderDetailDialog from "./OrderDetailDialog";
import OrderEditDialog from "./OrderEditDialog";
import {
  bulkUpdateOrders,
  deleteOrder,
  loadOrderDetail,
} from "@/lib/action/orders";
import {
  ORDER_FILTER_OPTIONS,
  ORDER_STATUS_OPTIONS,
} from "@/lib/order-status";
import type {
  DashboardRangeKey,
  OrderBulkResult,
  OrderDetail,
  OrderListFilters,
  OrderListPageData,
  OrderSortKey,
  WooOrderStatus,
} from "@/types";

const RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "6months", label: "Last 6 months" },
  { value: "1year", label: "Last 12 months" },
  { value: "all", label: "All time" },
];

const SORT_OPTIONS: Array<{ value: OrderSortKey; label: string }> = [
  { value: "date-desc", label: "Newest first" },
  { value: "date-asc", label: "Oldest first" },
  { value: "id-desc", label: "Highest order ID" },
  { value: "id-asc", label: "Lowest order ID" },
  { value: "modified-desc", label: "Recently modified" },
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
  if (filters.sort !== "date-desc") {
    params.set("sort", filters.sort);
  }
  params.set("range", filters.range);

  return params.toString();
}

export default function OrdersView({
  initialData,
}: {
  initialData: OrderListPageData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const data = initialData;
  const filters = initialData.filters;
  const [search, setSearch] = useState(initialData.filters.search);
  const [error, setError] = useState("");

  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editOrder, setEditOrder] = useState<OrderDetail | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] =
    useState<WooOrderStatus>("processing");
  const [bulkLoading, setBulkLoading] = useState(false);

  const navigate = (next: OrderListFilters) => {
    setSelectedIds([]);
    const query = buildQuery(next);
    startTransition(() => {
      router.push(`/orders${query ? `?${query}` : ""}`);
    });
  };

  const refreshList = () => {
    startTransition(() => router.refresh());
  };

  const changeRange = (range: DashboardRangeKey) => {
    navigate({ ...filters, range, page: 1 });
  };

  const changeStatus = (status: string) => {
    navigate({ ...filters, status, page: 1 });
  };

  const changeSort = (sort: OrderSortKey) => {
    navigate({ ...filters, sort, page: 1 });
  };

  const submitSearch = (value: string) => {
    navigate({ ...filters, search: value.trim(), page: 1 });
  };

  const changePage = (page: number) => {
    if (page < 1) {
      return;
    }
    navigate({ ...filters, page });
  };

  const applyBulkStatus = async () => {
    if (selectedIds.length === 0) {
      return;
    }

    setBulkLoading(true);
    setError("");

    try {
      const payload: OrderBulkResult = await bulkUpdateOrders({
        ids: selectedIds,
        status: bulkStatus,
      });

      const problems: string[] = [];

      if (payload.failed.length > 0) {
        problems.push(`${payload.failed.length} order(s) failed to update.`);
      }

      if (payload.bookingErrors.length > 0) {
        problems.push(
          `${payload.bookingErrors.length} SteadFast booking(s) failed.`,
        );
      }

      if (problems.length > 0) {
        const message = problems.join(" ");
        setError(message);
        toast.error(message);
      } else {
        toast.success(`${selectedIds.length} order(s) updated.`);
      }

      setSelectedIds([]);
      refreshList();
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Orders could not be updated.";
      setError(message);
      toast.error(message);
    } finally {
      setBulkLoading(false);
    }
  };

  const openDetail = async (id: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetail(null);

    try {
      const payload = await loadOrderDetail(id);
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
      const payload = await loadOrderDetail(id);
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

  const confirmDelete = async () => {
    if (deleteTarget === null) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      await deleteOrder(deleteTarget);

      if (detail?.id === deleteTarget) {
        setDetailOpen(false);
        setDetail(null);
      }

      setDeleteTarget(null);
      toast.success("Order deleted.");
      refreshList();
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Order could not be deleted.";
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const refreshDetail = async (id: number) => {
    try {
      setDetail(await loadOrderDetail(id));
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

        <div className="flex flex-wrap items-end gap-2">
          <FilterSelect
            label="Range"
            className="w-full sm:w-[150px]"
            value={filters.range}
            options={RANGE_OPTIONS}
            onChange={(value) => changeRange(value as DashboardRangeKey)}
          />

          <Button
            variant="secondary"
            disabled={isPending}
            onClick={refreshList}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {isPending ? "Loading" : "Refresh"}
          </Button>

          <Button
            variant="primary"
            onClick={() => router.push("/orders/add")}
          >
            <Plus className="h-3.5 w-3.5" />
            New order
          </Button>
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

      <DbNotice message="Employee assignment & order activity history require a database (not provided by WooCommerce API)." />

      <section className="space-y-3" aria-labelledby="all-orders-heading">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-indigo-500" />
          <h2
            id="all-orders-heading"
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500"
          >
            All Orders
          </h2>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-col gap-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 sm:flex-row sm:items-end sm:justify-between">
            <p className="text-[11px] font-semibold text-indigo-700">
              {selectedIds.length} order{selectedIds.length > 1 ? "s" : ""}{" "}
              selected
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <FilterSelect
                label="Bulk action"
                className="w-full sm:w-[190px]"
                value={bulkStatus}
                options={ORDER_STATUS_OPTIONS}
                onChange={(value) => setBulkStatus(value as WooOrderStatus)}
              />

              <Button
                variant="primary"
                isPending={bulkLoading}
                onClick={applyBulkStatus}
              >
                Apply to {selectedIds.length}
              </Button>

              <Button
                variant="tertiary"
                onClick={() => setSelectedIds([])}
              >
                Clear
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <SearchField
              name="search"
              value={search}
              onChange={setSearch}
              onSubmit={submitSearch}
              aria-label="Search orders"
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Search order or customer…" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <FilterSelect
              label="Status"
              className="w-full sm:w-[170px]"
              value={filters.status}
              options={ORDER_FILTER_OPTIONS}
              onChange={changeStatus}
            />

            <FilterSelect
              label="Sort"
              className="w-full sm:w-[180px]"
              value={filters.sort}
              options={SORT_OPTIONS}
              onChange={(value) => changeSort(value as OrderSortKey)}
            />
          </div>
        </div>

        <OrdersTable
          orders={data.orders}
          currencySymbol={data.currencySymbol}
          loading={isPending}
          page={data.page}
          perPage={data.perPage}
          totalPages={data.totalPages}
          totalResults={data.totalResults}
          selectedIds={selectedIds}
          onPageChange={changePage}
          onSelectionChange={setSelectedIds}
          onView={openDetail}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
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
          refreshList();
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
          refreshList();
        }}
      />

      <DeleteDialog
        open={deleteTarget !== null}
        title={`Delete order #${deleteTarget}?`}
        description="This removes the order from WooCommerce permanently. This action cannot be undone."
        confirmLabel="Delete order"
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
