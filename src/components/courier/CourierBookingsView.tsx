"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Checkbox, Chip, Input, Label, Modal, TextField } from "@heroui/react";
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  LayoutList,
  Link2,
  PauseCircle,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  ScanBarcode,
  Search,
  StickyNote,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportCourierBookingsCsv } from "@/lib/action/exports";
import {
  createSteadfastReturnRequest,
  linkCourierBookingByCid,
  loadCourierLabels,
} from "@/lib/action/courier";
import { printCourierLabels } from "@/lib/courier-labels";
import { toast } from "react-toastify";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import { formatMoney } from "@/lib/format";
import { displaySize, normalizeSize } from "@/lib/size";
import { customerDetailHref } from "@/lib/customer-link";
import { formatCourierStatusLabel } from "@/lib/courier-status";
import CourierStats from "./CourierStats";
import type {
  CourierBookingRow,
  CourierBookingsPageData,
  CourierSourceFilter,
  CourierStateFilter,
  DashboardRangeKey,
} from "@/types";

const STATE_CHIPS: Array<{
  value: CourierStateFilter;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
  iconClass: string;
}> = [
  {
    value: "all",
    label: "All active",
    Icon: LayoutList,
    activeClass: "border-indigo-300 bg-indigo-50 text-indigo-700",
    iconClass: "text-indigo-500",
  },
  {
    value: "in_review",
    label: "In review",
    Icon: ClipboardCheck,
    activeClass: "border-slate-300 bg-slate-100 text-slate-800",
    iconClass: "text-slate-500",
  },
  {
    value: "delivery_processing",
    label: "Delivery processing",
    Icon: Truck,
    activeClass: "border-sky-300 bg-sky-50 text-sky-700",
    iconClass: "text-sky-500",
  },
  {
    value: "cod_processing",
    label: "COD processing",
    Icon: Banknote,
    activeClass: "border-teal-300 bg-teal-50 text-teal-700",
    iconClass: "text-teal-500",
  },
  {
    value: "return_requests",
    label: "Return requests",
    Icon: RotateCcw,
    activeClass: "border-rose-300 bg-rose-50 text-rose-700",
    iconClass: "text-rose-500",
  },
  {
    value: "hold",
    label: "On hold",
    Icon: PauseCircle,
    activeClass: "border-amber-300 bg-amber-50 text-amber-700",
    iconClass: "text-amber-500",
  },
  {
    value: "exceptional",
    label: "Exceptional",
    Icon: AlertTriangle,
    activeClass: "border-orange-300 bg-orange-50 text-orange-700",
    iconClass: "text-orange-500",
  },
  {
    value: "manual_link",
    label: "Manual link",
    Icon: Link2,
    activeClass: "border-purple-300 bg-purple-50 text-purple-700",
    iconClass: "text-purple-500",
  },
  {
    value: "delivered",
    label: "Delivered",
    Icon: CheckCircle2,
    activeClass: "border-emerald-300 bg-emerald-50 text-emerald-700",
    iconClass: "text-emerald-500",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    Icon: XCircle,
    activeClass: "border-rose-300 bg-rose-50 text-rose-700",
    iconClass: "text-rose-500",
  },
];

const SOURCE_OPTIONS = [
  { value: "all", label: "All sources" },
  { value: "external", label: "External (live SteadFast)" },
  { value: "internal", label: "ERP bookings" },
];

const RANGE_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "6months", label: "Last 6 months" },
  { value: "1year", label: "Last 12 months" },
  { value: "all", label: "All time" },
];

const RANGE_LABELS: Record<DashboardRangeKey, string> = {
  today: "Today",
  yesterday: "Yesterday",
  "7days": "Last 7 days",
  "30days": "Last 30 days",
  "6months": "Last 6 months",
  "1year": "Last 12 months",
  all: "All time",
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "invoice", label: "Invoice A–Z" },
  { value: "recipient", label: "Recipient A–Z" },
  { value: "cod-high", label: "COD high → low" },
  { value: "cod-low", label: "COD low → high" },
];

function stateColor(
  label: string,
): "success" | "warning" | "accent" | "danger" | "default" {
  if (label === "Return Requests" || label === "Cancelled" || label === "Exceptional") {
    return "danger";
  }
  if (
    label === "In Review" ||
    label === "On Hold" ||
    label === "Pending" ||
    label === "Manual Link"
  ) {
    return "warning";
  }
  if (label === "Delivery Processing") return "accent";
  if (label === "COD Processing" || label === "Delivered") return "success";
  return "default";
}

function humanizeStatus(value: string): string {
  return formatCourierStatusLabel(value);
}

function formatDate(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function rowKey(row: CourierBookingRow): string {
  return row.consignmentId || row.trackingCode || row.invoice;
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-0.5 break-words text-xs font-semibold text-slate-800">
        {value || "—"}
      </p>
    </div>
  );
}

export default function CourierBookingsView({
  initialData,
}: {
  initialData: CourierBookingsPageData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const data = initialData;
  const { can } = usePermissions();
  const range = data.range ?? "all";
  const source = data.source ?? "all";
  const [printing, setPrinting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewRow, setViewRow] = useState<CourierBookingRow | null>(null);
  const [linkCid, setLinkCid] = useState("");
  const [linking, setLinking] = useState(false);
  const [searchInput, setSearchInput] = useState(data.search ?? "");
  const [returning, setReturning] = useState(false);
  const [modalError, setModalError] = useState("");
  const returnDetails = viewRow
    ? [
        { label: "Return reason", value: viewRow.returnReason?.trim() ?? "" },
        { label: "Return note", value: viewRow.returnNote?.trim() ?? "" },
        {
          label: "Requested at",
          value: viewRow.requestedAt ? formatDate(viewRow.requestedAt) : "",
        },
      ].filter((field) => Boolean(field.value))
    : [];

  useEffect(() => {
    const current = searchInput.trim();
    if (current === (data.search ?? "").trim()) return;
    const timer = setTimeout(() => {
      load(
        data.filter,
        range,
        1,
        current,
        data.sort ?? "newest",
        data.source ?? "all",
      );
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    if ((data.search ?? "") !== searchInput) {
      setSearchInput(data.search ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.search]);

  const requestReturn = async () => {
    if (!viewRow) return;
    const consignmentId = viewRow.consignmentId?.trim();
    const invoice = viewRow.invoice?.trim();
    const trackingCode = viewRow.trackingCode?.trim();
    if (!consignmentId && !invoice && !trackingCode) {
      const message = "This parcel has no consignment ID, invoice or tracking code for a return request.";
      setModalError(message);
      toast.error(message);
      return;
    }
    setReturning(true);
    setModalError("");
    try {
      await createSteadfastReturnRequest(
        consignmentId
          ? { consignmentId }
          : invoice
            ? { invoice }
            : { trackingCode },
      );
      toast.success("Return request submitted to SteadFast.");
      setViewRow(null);
      startTransition(() => router.refresh());
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Return request failed.";
      setModalError(message);
      toast.error(message);
    } finally {
      setReturning(false);
    }
  };

  const submitManualLink = async () => {
    if (!viewRow?.id) return;
    const cid = linkCid.trim();
    if (!cid) {
      toast.error("Enter a SteadFast consignment ID.");
      return;
    }
    setLinking(true);
    try {
      await linkCourierBookingByCid(viewRow.id, cid);
      toast.success(`Linked to consignment ${cid}.`);
      setLinkCid("");
      setViewRow(null);
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not link parcel.",
      );
    } finally {
      setLinking(false);
    }
  };

  const pageKeys = data.bookings.map(rowKey);
  const selectedSet = new Set(selectedIds);
  const selectedOnPage = pageKeys.filter((key) => selectedSet.has(key)).length;
  const allSelected =
    pageKeys.length > 0 && selectedOnPage === pageKeys.length;
  const someSelected = selectedOnPage > 0 && !allSelected;
  const selectionActive = selectedIds.length > 0;
  const selectedCount = selectedIds.length;

  const toggleRow = (key: string, checked: boolean) => {
    setSelectedIds((current) =>
      checked
        ? Array.from(new Set([...current, key]))
        : current.filter((item) => item !== key),
    );
  };

  const togglePage = (checked: boolean) => {
    setSelectedIds(checked ? pageKeys : []);
  };

  const printLabels = async () => {
    const popup = window.open("", "_blank");
    if (!popup) {
      toast.error("Popup blocked. Allow popups to print labels.");
      return;
    }
    popup.document.write(
      `<!doctype html><html><head><title>Preparing labels…</title></head><body style="font-family:Arial,sans-serif;padding:24px;color:#334155">Preparing labels…</body></html>`,
    );
    setPrinting(true);
    try {
      const labels = await loadCourierLabels(
        data.filter,
        range,
        selectionActive ? selectedIds : undefined,
        data.search ?? "",
        data.sort ?? "newest",
        source,
      );
      if (labels.bookings.length === 0) {
        popup.close();
        toast.error(
          selectionActive
            ? "None of the selected parcels match this filter."
            : "No parcels in this filter to print.",
        );
        return;
      }
      await printCourierLabels(
        labels.bookings,
        labels.store,
        labels.currencySymbol,
        popup,
      );
      toast.success(
        `Printing ${labels.bookings.length} label${
          labels.bookings.length === 1 ? "" : "s"
        }.`,
      );
      if (labels.warnings.length > 0) toast.warning(labels.warnings.join(" "));
    } catch (error) {
      popup.close();
      toast.error(
        error instanceof Error ? error.message : "Label printing failed.",
      );
    } finally {
      setPrinting(false);
    }
  };

  const load = (
    filter: CourierStateFilter,
    nextRange: DashboardRangeKey,
    page = 1,
    nextSearch = searchInput.trim(),
    nextSort = data.sort ?? "newest",
    nextSource: CourierSourceFilter = data.source ?? "all",
  ) => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("state", filter);
    if (nextSource !== "all") params.set("source", nextSource);
    if (nextRange !== "all") params.set("range", nextRange);
    if (page > 1) params.set("page", String(page));
    if (nextSearch) params.set("q", nextSearch);
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);

    const query = params.toString();
    setSelectedIds([]);
    startTransition(() => {
      router.push(`/courier${query ? `?${query}` : ""}`);
    });
  };

  const refresh = () => {
    setSelectedIds([]);
    startTransition(() => router.refresh());
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Courier
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            SteadFast bookings & live parcel states · {RANGE_LABELS[range]} ·{" "}
            {data.totalResults} in this view
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" disabled={isPending} onClick={refresh}>
            <RefreshCw className={isPending ? "animate-spin" : undefined} />
            {isPending ? "Refreshing…" : "Refresh"}
          </Button>
          <ExportCsvButton
            filename={`courier-${data.filter}-${source}-${range}-${new Date().toISOString().slice(0, 10)}.csv`}
            onExport={() =>
              exportCourierBookingsCsv(
                data.filter,
                range,
                selectionActive ? selectedIds : undefined,
                data.search ?? "",
                data.sort ?? "newest",
                source,
              )
            }
          />
          <Button variant="accent" isPending={printing} onClick={printLabels}>
            <Printer />
            Print Labels
            {selectionActive ? ` (${selectedCount})` : ""}
          </Button>
          {can("courier.book") && (
            <>
              <span className="hidden h-5 w-px bg-slate-200 sm:block" />
              <Button variant="success" href="/courier/add">
                <Plus />
                Add booking
              </Button>
            </>
          )}
        </div>
      </div>

      {data.warnings.length > 0 && (
        <div className="soft-inset rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-xs text-amber-800">
          {data.warnings.join(" ")}
        </div>
      )}

      <CourierStats
        balance={data.balance}
        states={data.states}
        currencySymbol={data.currencySymbol}
      />

      <section aria-labelledby="all-bookings-heading" className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-indigo-500" />
          <h2
            id="all-bookings-heading"
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500"
          >
            All Bookings
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATE_CHIPS.map(({ value, label, Icon, activeClass, iconClass }) => {
            const active = data.filter === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => load(value, range, 1)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  active
                    ? `${activeClass} shadow-sm`
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? "" : iconClass
                  }`}
                />
                {label}
              </button>
            );
          })}
        </div>

        <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
          <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <TextField
                value={searchInput}
                onChange={setSearchInput}
                className="w-full"
              >
                <Label className="sr-only">Search parcels</Label>
                <Input
                  className="pl-9"
                  placeholder="Search invoice, CID, recipient…"
                />
              </TextField>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
                hideLabel
                label="Parcel source"
                value={source}
                options={SOURCE_OPTIONS}
                className="w-48"
                onChange={(value) =>
                  load(
                    data.filter,
                    range,
                    1,
                    searchInput,
                    data.sort ?? "newest",
                    value as CourierSourceFilter,
                  )
                }
              />
              <FilterSelect
                hideLabel
                label="Duration"
                value={range}
                options={RANGE_OPTIONS}
                className="w-40"
                onChange={(value) =>
                  load(data.filter, value as DashboardRangeKey, 1)
                }
              />
              <FilterSelect
                hideLabel
                label="Sort by"
                value={data.sort ?? "newest"}
                options={SORT_OPTIONS}
                className="w-44"
                onChange={(value) =>
                  load(data.filter, range, 1, searchInput, value)
                }
              />
            </div>
          </div>

          {selectionActive && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 bg-indigo-50/50 px-5 py-2.5">
              <p className="text-[11px] font-semibold text-indigo-700">
                {selectedCount} parcel{selectedCount === 1 ? "" : "s"} selected
                — Print and Export use only the selected parcels.
              </p>
              <Button
                size="sm"
                variant="tertiary"
                onClick={() => setSelectedIds([])}
              >
                <X className="h-3.5 w-3.5" />
                Clear selection
              </Button>
            </div>
          )}

          {data.bookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <th className="w-10 px-4 py-3">
                      <Checkbox
                        aria-label="Select all parcels on this page"
                        isSelected={allSelected}
                        isIndeterminate={someSelected}
                        onChange={(isSelected) => togglePage(isSelected)}
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </th>
                    <th className="px-4 py-3 font-bold">Consignment</th>
                    <th className="px-4 py-3 font-bold">Invoice</th>
                    <th className="px-4 py-3 font-bold">Order</th>
                    <th className="px-4 py-3 font-bold">Recipient</th>
                    <th className="px-4 py-3 font-bold">State</th>
                    <th className="px-4 py-3 text-right font-bold">COD</th>
                    <th className="px-4 py-3 font-bold">Created</th>
                    <th className="px-4 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.bookings.map((row) => {
                    const key = rowKey(row);
                    return (
                      <tr key={key} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <Checkbox
                            aria-label={`Select parcel ${key}`}
                            isSelected={selectedSet.has(key)}
                            onChange={(isSelected) =>
                              toggleRow(key, isSelected)
                            }
                          >
                            <Checkbox.Content>
                              <Checkbox.Control>
                                <Checkbox.Indicator />
                              </Checkbox.Control>
                            </Checkbox.Content>
                          </Checkbox>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                          {row.consignmentId || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-indigo-600">
                          {row.invoice || "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                          {row.orderId || row.matchedOrderId ? (
                            <Link
                              href={`/orders/${row.orderId ?? row.matchedOrderId}`}
                              className="text-indigo-600 hover:underline"
                              title={
                                row.orderId
                                  ? undefined
                                  : "Matched WooCommerce order (not linked in ERP)"
                              }
                            >
                              #{row.orderId ?? row.matchedOrderId}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {(() => {
                            const href = customerDetailHref({
                              phone: row.recipientPhone,
                              orderId: row.orderId ?? row.matchedOrderId,
                            });
                            return (
                              <>
                                <div className="flex items-center gap-1.5">
                                  {href ? (
                                    <Link
                                      href={href}
                                      className="text-xs font-semibold text-indigo-700 hover:underline"
                                    >
                                      {row.recipientName}
                                    </Link>
                                  ) : (
                                    <p className="text-xs font-semibold text-slate-800">
                                      {row.recipientName}
                                    </p>
                                  )}
                                  <span
                                    className={`inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
                                      row.isExternal
                                        ? "border-amber-200 bg-amber-50 text-amber-700"
                                        : "border-indigo-200 bg-indigo-50 text-indigo-700"
                                    }`}
                                  >
                                    {row.isExternal ? "External" : "ERP"}
                                  </span>
                                </div>
                                {href ? (
                                  <Link
                                    href={href}
                                    className="block text-[11px] text-slate-500 hover:text-indigo-600 hover:underline"
                                  >
                                    {row.recipientPhone || "—"}
                                  </Link>
                                ) : (
                                  <p className="text-[11px] text-slate-500">
                                    {row.recipientPhone}
                                  </p>
                                )}
                              </>
                            );
                          })()}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <Chip
                            size="sm"
                            variant="soft"
                            color={stateColor(row.stateLabel)}
                          >
                            <Chip.Label className="whitespace-nowrap">
                              {row.stateLabel}
                            </Chip.Label>
                          </Chip>
                          {row.webhookStatus && (
                            <p
                              className="mt-1 max-w-[130px] truncate text-[10px] font-medium text-emerald-600"
                              title={`Webhook: ${humanizeStatus(row.webhookStatus)}`}
                            >
                              Webhook: {humanizeStatus(row.webhookStatus)}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-xs font-semibold text-slate-800 tabular-nums">
                          {formatMoney(row.codAmount, data.currencySymbol)}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-500">
                          {formatDate(row.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              isIconOnly
                              variant="tertiary"
                              aria-label={`View parcel ${key}`}
                              title="View parcel"
                              onClick={() => {
                                setModalError("");
                                setViewRow(row);
                              }}
                            >
                              <Eye />
                            </Button>
                            <Button
                              isIconOnly
                              variant="tertiary"
                              aria-label={`Track parcel ${key}`}
                              title="Track parcel"
                              onClick={() => {
                                const invoice = row.invoice?.trim();
                                const value =
                                  invoice ||
                                  row.consignmentId ||
                                  row.trackingCode;
                                const mode = invoice
                                  ? "invoice"
                                  : row.consignmentId
                                    ? "cid"
                                    : "tracking";
                                router.push(
                                  `/courier/tracking?mode=${mode}&q=${encodeURIComponent(value)}`,
                                );
                              }}
                            >
                              <Search />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                <Truck className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                {isPending
                  ? "Loading bookings…"
                  : `No active bookings in ${RANGE_LABELS[range].toLowerCase()}`}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Book a new parcel or widen the state and duration filters.
              </p>
            </div>
          )}

          <TablePagination
            page={data.page}
            perPage={20}
            totalPages={data.totalPages}
            totalResults={data.totalResults}
            itemLabel="bookings"
            loading={isPending}
            onPageChange={(page) => load(data.filter, range, page)}
          />
        </div>
      </section>

      <Modal.Backdrop
        isOpen={Boolean(viewRow)}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setViewRow(null);
            setModalError("");
          }
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[640px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Courier details</Modal.Heading>
              <p className="text-[11px] text-slate-500">
                {viewRow?.consignmentId ||
                  viewRow?.trackingCode ||
                  viewRow?.invoice ||
                  ""}
              </p>
            </Modal.Header>

            <Modal.Body>
              {viewRow && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <DetailField
                      label="Product"
                      value={viewRow.productName ?? ""}
                    />
                    <DetailField label="Size" value={displaySize(viewRow.size, "")} />
                    <DetailField label="Invoice" value={viewRow.invoice} />
                    <DetailField
                      label="Order"
                      value={
                        viewRow.orderId
                          ? `#${viewRow.orderId}`
                          : viewRow.matchedOrderId
                            ? `#${viewRow.matchedOrderId} (matched)`
                            : ""
                      }
                    />
                    <DetailField
                      label="Consignment"
                      value={viewRow.consignmentId}
                    />
                    <DetailField
                      label="Tracking"
                      value={viewRow.trackingCode}
                    />
                    {(() => {
                      const href = customerDetailHref({
                        phone: viewRow.recipientPhone,
                        orderId: viewRow.orderId ?? viewRow.matchedOrderId,
                      });
                      if (!href) {
                        return (
                          <>
                            <DetailField
                              label="Recipient"
                              value={viewRow.recipientName}
                            />
                            <DetailField
                              label="Phone"
                              value={viewRow.recipientPhone}
                            />
                          </>
                        );
                      }
                      return (
                        <>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-slate-500">
                              Recipient
                            </p>
                            <Link
                              href={href}
                              className="mt-0.5 block break-words text-xs font-semibold text-indigo-700 hover:underline"
                            >
                              {viewRow.recipientName || "—"}
                            </Link>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-slate-500">
                              Phone
                            </p>
                            <Link
                              href={href}
                              className="mt-0.5 block break-words text-xs font-semibold text-indigo-700 hover:underline"
                            >
                              {viewRow.recipientPhone || "—"}
                            </Link>
                          </div>
                        </>
                      );
                    })()}
                    <DetailField
                      label="COD"
                      value={formatMoney(
                        viewRow.codAmount,
                        data.currencySymbol,
                      )}
                    />
                    <DetailField
                      label="Created"
                      value={formatDate(viewRow.createdAt)}
                    />
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-slate-500">
                      Latest status
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Chip
                        size="sm"
                        variant="soft"
                        color={stateColor(viewRow.stateLabel)}
                      >
                        <Chip.Label>{viewRow.stateLabel}</Chip.Label>
                      </Chip>
                      {viewRow.status &&
                        humanizeStatus(viewRow.status) !== viewRow.stateLabel && (
                          <span className="text-[11px] font-medium text-slate-600">
                            {humanizeStatus(viewRow.status)}
                          </span>
                        )}
                      {viewRow.webhookStatus && (
                        <span className="text-[11px] text-slate-500">
                          Webhook: {humanizeStatus(viewRow.webhookStatus)}
                        </span>
                      )}
                    </div>
                  </div>

                    <DetailField
                      label="Source"
                      value={viewRow.isExternal ? "External (live SteadFast)" : "ERP"}
                    />
                    <DetailField
                      label="Address"
                      value={viewRow.recipientAddress}
                    />
                  {viewRow.isExternal && !viewRow.orderId && (
                    <p className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
                      {viewRow.matchedOrderId
                        ? `This external SteadFast parcel is matched to WooCommerce order #${viewRow.matchedOrderId} by invoice or recipient details. It is still not linked in ERP, so product data is read-only and order edit/resend remain unavailable.`
                        : "This external SteadFast parcel is not linked to a WooCommerce order. You can request a return, track it, or scan/restock it; order edit and resend need a linked order."}
                    </p>
                  )}
                  {modalError && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] leading-relaxed text-rose-700">
                      {modalError}
                    </p>
                  )}
                  {returnDetails.length > 0 && (
                    <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl border border-rose-100 bg-rose-50/50 p-3">
                      {returnDetails.map((field) => (
                        <div key={field.label} className="min-w-[140px] flex-1">
                          <DetailField
                            label={field.label}
                            value={field.value}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  {viewRow.note?.trim() && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5">
                      <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                          Delivery Note
                        </p>
                        <p className="mt-0.5 break-words text-xs font-medium leading-relaxed text-amber-950">
                          {viewRow.note}
                        </p>
                      </div>
                    </div>
                  )}
                  {viewRow.stateLabel === "Manual Link" &&
                    viewRow.id &&
                    can("bookParcel") && (
                      <div className="space-y-2 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3">
                        <p className="text-[11px] font-semibold text-amber-800">
                          Link by consignment ID
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                          <div className="flex-1">
                            <TextField
                              name="linkConsignmentId"
                              value={linkCid}
                              onChange={setLinkCid}
                            >
                              <Label>Consignment ID</Label>
                              <Input placeholder="Enter SteadFast CID" />
                            </TextField>
                          </div>
                          <Button
                            variant="primary"
                            isPending={linking}
                            onClick={submitManualLink}
                          >
                            <Link2 className="h-3.5 w-3.5" />
                            Link parcel
                          </Button>
                        </div>
                      </div>
                    )}
                </div>
              )}
            </Modal.Body>

            <Modal.Footer className="flex flex-wrap gap-2">
              {(viewRow?.orderId || viewRow?.matchedOrderId) && (
                <Button
                  variant="secondary"
                  href={`/orders/${viewRow.orderId ?? viewRow.matchedOrderId}`}
                >
                  <Eye />
                  View order
                </Button>
              )}
              {viewRow?.orderId && (
                <Button
                  variant="secondary"
                  href={`/courier/manage?orderId=${viewRow.orderId}`}
                >
                  <Pencil />
                  Edit / Resend
                </Button>
              )}
              {can("manageReturns") &&
                viewRow &&
                !viewRow.returnReason &&
                (viewRow.consignmentId || viewRow.invoice || viewRow.trackingCode) && (
                  <Button
                    variant="secondary"
                    isPending={returning}
                    onClick={() => void requestReturn()}
                  >
                    <RotateCcw />
                    Request return
                  </Button>
                )}
              {can("courier.scan") && viewRow && (
                <Button
                  variant="tertiary"
                  onClick={() => {
                    const codeValue =
                      viewRow.consignmentId ||
                      viewRow.invoice ||
                      viewRow.trackingCode ||
                      "";
                    setViewRow(null);
                    router.push(
                      `/courier/scan${codeValue ? `?code=${encodeURIComponent(codeValue)}` : ""}`,
                    );
                  }}
                >
                  <ScanBarcode />
                  Scan & restock
                </Button>
              )}
              <Button
                variant="info"
                onClick={() => {
                  if (!viewRow) return;
                  const invoice = viewRow.invoice?.trim();
                  const value =
                    invoice ||
                    viewRow.consignmentId ||
                    viewRow.trackingCode;
                  const mode = invoice
                    ? "invoice"
                    : viewRow.consignmentId
                      ? "cid"
                      : "tracking";
                  const query = encodeURIComponent(value);
                  setViewRow(null);
                  router.push(`/courier/tracking?mode=${mode}&q=${query}`);
                }}
              >
                <Search />
                Track
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}
