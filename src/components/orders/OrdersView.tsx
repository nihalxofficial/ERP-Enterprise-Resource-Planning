"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input, Label, SearchField, TextField } from "@heroui/react";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutList,
  Loader,
  PackageSearch,
  RefreshCw,
  RotateCcw,
  Truck,
  Undo2,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportOrdersCsv } from "@/lib/action/exports";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import FilterSelect from "@/components/ui/FilterSelect";
import OrderStats from "./OrderStats";
import OrdersTable from "./OrdersTable";
import OrderEditDialog from "./OrderEditDialog";
import {
  bulkAssignOrders,
  bulkUpdateOrders,
  loadOrderDetail,
} from "@/lib/action/orders";
import { bookOrders } from "@/lib/action/courier";
import { checkRecentDuplicateOrders } from "@/lib/action/courier-duplicates";
import DuplicatePurchaseDialog from "@/components/courier/DuplicatePurchaseDialog";
import { useDuplicatePurchaseGuard } from "@/components/courier/useDuplicatePurchaseGuard";
import { getErrorMessage } from "@/lib/core/errors";
import {
  EDITABLE_ORDER_STATUS_OPTIONS,
} from "@/lib/order-status";
import type {
  BookOrderResult,
  DashboardRangeKey,
  DuplicatePurchaseCheck,
  OrderBulkResult,
  OrderDetail,
  OrderListFilters,
  OrderListPageData,
  OrderSortKey,
  WooOrderStatus,
} from "@/types";

const RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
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



const STATUS_CHIPS: Array<{ value: string; label: string; Icon: LucideIcon }> = [
  { value: "any", label: "All", Icon: LayoutList },
  { value: "pending", label: "Pending", Icon: Clock },
  { value: "processing", label: "Processing", Icon: Loader },
  { value: "completed", label: "Completed", Icon: CheckCircle2 },
  { value: "cancelled", label: "Cancelled", Icon: XCircle },
  { value: "refunded", label: "Refunded", Icon: RotateCcw },
  { value: "return", label: "Return", Icon: Undo2 },
  { value: "resend", label: "Resend", Icon: RefreshCw },
  { value: "booked", label: "Booked", Icon: Truck },
  {
    value: "steadfast_pending",
    label: "Courier Pending",
    Icon: PackageSearch,
  },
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
  employees = [],
}: {
  initialData: OrderListPageData;
  employees?: Array<{ id: string; name: string; permitted?: boolean }>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const data = initialData;
  const filters = initialData.filters;
  const { can } = usePermissions();
  const canEdit = can("orders.edit");
  const canBook = can("courier.book");
  const canBulk = canEdit || canBook;
  const [search, setSearch] = useState(initialData.filters.search);
  const [error, setError] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editOrder, setEditOrder] = useState<OrderDetail | null>(null);
  const [editLoading, setEditLoading] = useState(false);



  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bookingErrors, setBookingErrors] = useState<Record<number, string>>(
    {},
  );
  const {
    pendingDuplicate,
    askDuplicateConfirmation,
    resolveDuplicateConfirmation,
  } = useDuplicatePurchaseGuard();
  const [bulkStatus, setBulkStatus] =
    useState<WooOrderStatus>("processing");
  const [bulkAssigneeId, setBulkAssigneeId] = useState("");
  const [bulkAssignNote, setBulkAssignNote] = useState("");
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

  const bulkBook = async () => {
    if (selectedIds.length === 0) return;

    setBulkLoading(true);
    setError("");
    setBookingErrors({});

    try {
      let duplicateChecks: DuplicatePurchaseCheck[] = [];
      try {
        duplicateChecks = await checkRecentDuplicateOrders(selectedIds);
      } catch {
        // Duplicate pre-check must never block the existing booking flow.
        duplicateChecks = [];
      }

      const duplicateById = new Map(
        duplicateChecks
          .filter((check) => check.requiresConfirmation)
          .map((check) => [check.orderId, check]),
      );
      const normalIds = selectedIds.filter((id) => !duplicateById.has(id));
      const results: BookOrderResult[] = [];

      if (normalIds.length > 0) {
        results.push(...(await bookOrders(normalIds)));
      }

      for (const id of selectedIds) {
        const duplicate = duplicateById.get(id);
        if (!duplicate) continue;

        const confirmed = await askDuplicateConfirmation(duplicate);
        if (!confirmed) {
          results.push({
            id,
            ok: false,
            skipped: true,
            reason: "Cancelled — duplicate purchase not confirmed.",
          });
          continue;
        }

        try {
          results.push(...(await bookOrders([id])));
        } catch (singleError) {
          results.push({
            id,
            ok: false,
            reason: getErrorMessage(singleError, "Booking failed."),
          });
        }
      }

      const errors: Record<number, string> = {};
      let booked = 0;

      for (const result of results) {
        if (result.ok) {
          booked += 1;
        } else {
          errors[result.id] = result.reason || "Booking failed.";
        }
      }

      setBookingErrors(errors);
      if (booked > 0) {
        toast.success(`${booked} order(s) booked.`);
      } else {
        toast.error("No orders were booked.");
      }
      setSelectedIds([]);
      refreshList();
    } catch (requestError) {
      const message = getErrorMessage(requestError, "Bulk booking failed.");
      setError(message);
      toast.error(message);
    } finally {
      setBulkLoading(false);
    }
  };

  const bulkAssign = async () => {
    if (selectedIds.length === 0) return;
    if (!bulkAssigneeId) {
      toast.error("Select an employee to assign.");
      return;
    }

    const employee = employees.find((item) => item.id === bulkAssigneeId);
    if (employee?.permitted === false) {
      toast.error("This employee has no access to the selected store.");
      return;
    }
    setBulkLoading(true);
    setError("");

    try {
      const results = await bulkAssignOrders(selectedIds, {
        assigneeId: bulkAssigneeId,
        assigneeName: employee?.name,
        note: bulkAssignNote.trim() || undefined,
      });
      const ok = results.filter((row) => row.ok).length;
      const failed = results.length - ok;

      if (ok > 0) toast.success(`${ok} order(s) assigned.`);
      if (failed > 0) toast.error(`${failed} assignment(s) failed.`);

      setBulkAssignNote("");
      setSelectedIds([]);
      refreshList();
    } catch (requestError) {
      const message = getErrorMessage(requestError, "Bulk assign failed.");
      setError(message);
      toast.error(message);
    } finally {
      setBulkLoading(false);
    }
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
      const message = getErrorMessage(
        requestError,
        "Orders could not be updated.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setBulkLoading(false);
    }
  };

  const openDetail = (id: number) => {
    router.push(`/orders/${id}`);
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
        getErrorMessage(requestError, "Order could not be loaded."),
      );
    } finally {
      setEditLoading(false);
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

          <Button variant="accentSoft" href="/employees/tasks">
            <ClipboardList />
            All order tasks
          </Button>
          <ExportCsvButton
            filename={`orders-${new Date().toISOString().slice(0, 10)}.csv`}
            onExport={() =>
              exportOrdersCsv({
                status: filters.status,
                search: filters.search,
                range: filters.range,
                sort: filters.sort,
              })
            }
          />
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={refreshList}
          >
            <RefreshCw className={isPending ? "animate-spin" : undefined} />
            {isPending ? "Refreshing…" : "Refresh"}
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

        {selectedIds.length > 0 && canBulk && (
          <div className="flex flex-col gap-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 sm:flex-row sm:items-end sm:justify-between">
            <p className="text-[11px] font-semibold text-indigo-700">
              {selectedIds.length} order{selectedIds.length > 1 ? "s" : ""}{" "}
              selected
            </p>
            <div className="flex flex-wrap items-end gap-2">
              {canEdit && (
                <>
                  <FilterSelect
                    label="Bulk action"
                    className="w-full sm:w-[190px]"
                    value={bulkStatus}
                    options={EDITABLE_ORDER_STATUS_OPTIONS}
                    onChange={(value) => setBulkStatus(value as WooOrderStatus)}
                  />

                  <Button
                    variant="secondary"
                    isPending={bulkLoading}
                    onClick={applyBulkStatus}
                  >
                    Apply to {selectedIds.length}
                  </Button>
                </>
              )}

              {canBook && (
                <Button
                  variant="courier"
                  isPending={bulkLoading}
                  onClick={bulkBook}
                >
                  <Truck />
                  Book Selected
                </Button>
              )}

              {canEdit && (
                <>
                  <span className="hidden h-5 w-px bg-indigo-200 sm:block" />

                  <FilterSelect
                    label="Assign to"
                    className="w-full sm:w-[170px]"
                    value={bulkAssigneeId}
                    options={[
                      { value: "", label: "Select employee" },
                      ...employees.map((employee) => ({
                        value: employee.id,
                        label:
                          employee.permitted === false
                            ? `${employee.name} — not permitted`
                            : employee.name,
                        disabled: employee.permitted === false,
                      })),
                    ]}
                    onChange={setBulkAssigneeId}
                  />

                  <TextField
                    name="bulkAssignNote"
                    value={bulkAssignNote}
                    onChange={setBulkAssignNote}
                  >
                    <Label>Assign note</Label>
                    <Input placeholder="Note for the employee" />
                  </TextField>

                  <Button
                    variant="secondary"
                    isPending={bulkLoading}
                    onClick={bulkAssign}
                  >
                    Assign
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_CHIPS.map(({ value, label, Icon }) => {
            const active = filters.status === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => changeStatus(value)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>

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
          bookingErrors={bookingErrors}
          onPageChange={changePage}
          onSelectionChange={setSelectedIds}
          onView={openDetail}
          onEdit={openEdit}
          canEdit={canEdit}
          canSelect={canBulk}
          canTrack={can("viewCourier")}
        />
      </section>

      <OrderEditDialog
        key={editOrder?.id ?? "edit-empty"}
        open={editOpen}
        order={editOrder}
        loading={editLoading}
        employees={employees}
        onClose={() => {
          setEditOpen(false);
          setEditOrder(null);
        }}
        onUpdated={() => {
          refreshList();
        }}
      />

      <DuplicatePurchaseDialog
        key={pendingDuplicate?.orderId ?? "duplicate-none"}
        check={pendingDuplicate}
        onConfirm={() => {
          if (pendingDuplicate) {
            resolveDuplicateConfirmation(true, pendingDuplicate.orderId);
          }
        }}
        onCancel={() => {
          if (pendingDuplicate) {
            resolveDuplicateConfirmation(false, pendingDuplicate.orderId);
          }
        }}
      />

    </div>
  );
}
