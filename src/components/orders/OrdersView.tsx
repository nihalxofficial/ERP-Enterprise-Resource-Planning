"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  Button,
  Label,
  ListBox,
  SearchField,
  Select,
} from "@heroui/react";
import { Plus, RefreshCw } from "lucide-react";
import OrderStats from "./OrderStats";
import OrdersTable from "./OrdersTable";
import OrderDetailDialog from "./OrderDetailDialog";
import OrderEditDialog from "./OrderEditDialog";
import type {
  DashboardRangeKey,
  OrderBulkResult,
  OrderDetail,
  OrderListFilters,
  OrderListPageData,
  OrderSortKey,
  WooOrderStatus,
} from "@/types";

const RANGE_OPTIONS: Array<{ key: DashboardRangeKey; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7days", label: "Last 7 days" },
  { key: "30days", label: "Last 30 days" },
  { key: "6months", label: "Last 6 months" },
  { key: "1year", label: "Last 12 months" },
  { key: "all", label: "All time" },
];

const STATUS_OPTIONS = [
  { value: "any", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "on-hold", label: "On hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
];

const SORT_OPTIONS: Array<{ value: OrderSortKey; label: string }> = [
  { value: "date-desc", label: "Newest first" },
  { value: "date-asc", label: "Oldest first" },
  { value: "id-desc", label: "Highest order ID" },
  { value: "id-asc", label: "Lowest order ID" },
  { value: "modified-desc", label: "Recently modified" },
];

const BULK_STATUS_OPTIONS: Array<{
  value: WooOrderStatus;
  label: string;
}> = [
  { value: "processing", label: "Confirm (Processing)" },
  { value: "on-hold", label: "Hold" },
  { value: "completed", label: "Complete" },
  { value: "cancelled", label: "Cancel" },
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

  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] =
    useState<WooOrderStatus>("processing");
  const [bulkLoading, setBulkLoading] = useState(false);

  const load = async (next: OrderListFilters) => {
    setLoading(true);
    setError("");
    setSelectedIds([]);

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

  const changeSort = (sort: OrderSortKey) => {
    load({ ...filters, sort, page: 1 });
  };

  const submitSearch = (value: string) => {
    load({ ...filters, search: value.trim(), page: 1 });
  };

  const changePage = (page: number) => {
    if (page < 1) {
      return;
    }
    load({ ...filters, page });
  };

  const toggleSelect = (id: number, selected: boolean) => {
    setSelectedIds((current) =>
      selected
        ? current.includes(id)
          ? current
          : [...current, id]
        : current.filter((item) => item !== id),
    );
  };

  const toggleAll = (selected: boolean) => {
    setSelectedIds(selected ? data.orders.map((order) => order.id) : []);
  };

  const applyBulkStatus = async () => {
    if (selectedIds.length === 0) {
      return;
    }

    setBulkLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids: selectedIds,
          status: bulkStatus,
        }),
      });
      const payload = (await response.json()) as OrderBulkResult & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Orders could not be updated.");
      }

      const problems: string[] = [];

      if (payload.failed.length > 0) {
        problems.push(
          `${payload.failed.length} order(s) failed to update.`,
        );
      }

      if (payload.bookingErrors.length > 0) {
        problems.push(
          `${payload.bookingErrors.length} SteadFast booking(s) failed.`,
        );
      }

      if (problems.length > 0) {
        setError(problems.join(" "));
      }

      setSelectedIds([]);
      await load(filters);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Orders could not be updated.",
      );
    } finally {
      setBulkLoading(false);
    }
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

  const confirmDelete = async () => {
    if (deleteTarget === null) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/orders/${deleteTarget}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Order could not be deleted.");
      }

      if (detail?.id === deleteTarget) {
        setDetailOpen(false);
        setDetail(null);
      }

      setDeleteTarget(null);
      await load(filters);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Order could not be deleted.",
      );
    } finally {
      setDeleting(false);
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

        <div className="flex flex-wrap items-end gap-2">
          <Select
            className="w-full sm:w-[150px]"
            aria-label="Date range"
            placeholder="Range"
            value={filters.range}
            onChange={(value) =>
              changeRange((value as DashboardRangeKey) ?? "30days")
            }
          >
            <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Range
            </Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {RANGE_OPTIONS.map((option) => (
                  <ListBox.Item
                    key={option.key}
                    id={option.key}
                    textValue={option.label}
                  >
                    {option.label}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          <Button
            variant="secondary"
            isDisabled={loading}
            onPress={() => load(filters)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {loading ? "Loading" : "Refresh"}
          </Button>

          <Button
            variant="primary"
            onPress={() => router.push("/orders/add")}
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
              <Select
                className="w-full sm:w-[190px]"
                aria-label="Bulk order action"
                placeholder="Action"
                value={bulkStatus}
                onChange={(value) =>
                  setBulkStatus((value as WooOrderStatus) ?? "processing")
                }
              >
                <Label className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  Bulk action
                </Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    {BULK_STATUS_OPTIONS.map((option) => (
                      <ListBox.Item
                        key={option.value}
                        id={option.value}
                        textValue={option.label}
                      >
                        {option.label}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>

              <Button
                variant="primary"
                isPending={bulkLoading}
                onPress={applyBulkStatus}
              >
                Apply to {selectedIds.length}
              </Button>

              <Button
                variant="tertiary"
                onPress={() => setSelectedIds([])}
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
            <Select
              className="w-full sm:w-[170px]"
              aria-label="Filter by status"
              placeholder="Status"
              value={filters.status}
              onChange={(value) =>
                changeStatus(String(value ?? "any"))
              }
            >
              <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Status
              </Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {STATUS_OPTIONS.map((status) => (
                    <ListBox.Item
                      key={status.value}
                      id={status.value}
                      textValue={status.label}
                    >
                      {status.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <Select
              className="w-full sm:w-[180px]"
              aria-label="Sort orders"
              placeholder="Sort"
              value={filters.sort}
              onChange={(value) =>
                changeSort((value as OrderSortKey) ?? "date-desc")
              }
            >
              <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Sort
              </Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {SORT_OPTIONS.map((option) => (
                    <ListBox.Item
                      key={option.value}
                      id={option.value}
                      textValue={option.label}
                    >
                      {option.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
          </div>
        </div>

        <OrdersTable
          orders={data.orders}
          currencySymbol={data.currencySymbol}
          loading={loading}
          page={data.page}
          perPage={data.perPage}
          totalPages={data.totalPages}
          totalResults={data.totalResults}
          selectedIds={selectedIds}
          onPageChange={changePage}
          onToggleSelect={toggleSelect}
          onToggleAll={toggleAll}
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

      <AlertDialog.Backdrop
        isOpen={deleteTarget !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setDeleteTarget(null);
          }
        }}
      >
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-[420px]">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>
                Delete order #{deleteTarget}?
              </AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm leading-relaxed text-slate-600">
                This removes the order from WooCommerce permanently. This action
                cannot be undone.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button
                variant="tertiary"
                onPress={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                isPending={deleting}
                onPress={confirmDelete}
              >
                Delete order
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </div>
  );
}
