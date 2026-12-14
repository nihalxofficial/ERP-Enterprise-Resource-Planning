"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Chip } from "@heroui/react";
import { Plus, Printer, RefreshCw, Search, Truck } from "lucide-react";
import Button from "@/components/ui/Button";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportCourierBookingsCsv } from "@/lib/action/exports";
import { loadCourierLabels } from "@/lib/action/courier";
import { printCourierLabels } from "@/lib/courier-labels";
import { toast } from "react-toastify";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import { formatMoney } from "@/lib/format";
import CourierStats from "./CourierStats";
import type { CourierBookingsPageData, CourierStateFilter } from "@/types";

const STATE_OPTIONS = [
  { value: "all", label: "All active states" },
  { value: "in_review", label: "In review" },
  { value: "pending", label: "Pending (in transit)" },
  { value: "delivery_processing", label: "Delivery processing" },
  { value: "cod_processing", label: "COD processing" },
  { value: "return_requests", label: "Return requests" },
];

function stateColor(
  label: string,
): "success" | "warning" | "accent" | "danger" | "default" {
  if (label === "Return Requests") return "danger";
  if (label === "In Review") return "warning";
  if (label === "Delivery Processing") return "accent";
  if (label === "COD Processing") return "success";
  return "default";
}

function humanizeStatus(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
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

export default function CourierBookingsView({
  initialData,
}: {
  initialData: CourierBookingsPageData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const data = initialData;
  const { can } = usePermissions();
  const isPendingView = data.filter === "pending";
  const [printing, setPrinting] = useState(false);

  const printLabels = async () => {
    setPrinting(true);
    try {
      const labels = await loadCourierLabels(data.filter);
      if (labels.bookings.length === 0) {
        toast.error("No parcels in this filter to print.");
        return;
      }
      await printCourierLabels(labels.bookings, labels.store, labels.currencySymbol);
      toast.success(`Printing ${labels.bookings.length} labels.`);
      if (labels.warnings.length > 0) toast.warning(labels.warnings.join(" "));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Label printing failed.");
    } finally {
      setPrinting(false);
    }
  };

  const load = (filter: CourierStateFilter, page = 1) => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("state", filter);
    if (page > 1) params.set("page", String(page));

    const query = params.toString();
    startTransition(() => {
      router.push(`/courier${query ? `?${query}` : ""}`);
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            {isPendingView ? "Pending Parcels" : "Courier"}
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {isPendingView
              ? `Approved SteadFast parcels with the rider, not yet delivered · ${data.totalResults} pending`
              : `SteadFast bookings &amp; live parcel states · ${data.totalResults} in this view`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={() => startTransition(() => router.refresh())}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          {can("courier.book") && (
            <Button variant="primary" href="/courier/add">
              <Plus className="h-3.5 w-3.5" />
              Add booking
            </Button>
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

      <section aria-labelledby="all-bookings-heading">
        <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 id="all-bookings-heading" className="text-sm font-bold text-slate-900">
                {isPendingView ? "Pending Parcels" : "All Bookings"}
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {isPendingView
                  ? "SteadFast delivery_processing parcels whose status is pending"
                  : "Active SteadFast parcels by state"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
                hideLabel
                label="Parcel state"
                value={data.filter}
                options={STATE_OPTIONS}
                className="w-52"
                onChange={(value) => load(value as CourierStateFilter, 1)}
              />
              <Button variant="secondary" isPending={printing} onClick={printLabels}>
                <Printer className="h-3.5 w-3.5" />
                Print Labels
              </Button>
              <ExportCsvButton
                filename={`${isPendingView ? "courier-pending" : `courier-${data.filter}`}-${new Date().toISOString().slice(0, 10)}.csv`}
                onExport={() => exportCourierBookingsCsv(data.filter)}
              />
            </div>
          </div>
          {data.bookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <th className="px-4 py-3 font-bold">Consignment</th>
                    <th className="px-4 py-3 font-bold">Invoice</th>
                    <th className="px-4 py-3 font-bold">Order</th>
                    <th className="px-4 py-3 font-bold">Recipient</th>
                    <th className="px-4 py-3 font-bold">Note</th>
                    <th className="px-4 py-3 font-bold">State</th>
                    <th className="px-4 py-3 text-right font-bold">COD</th>
                    <th className="px-4 py-3 font-bold">Created</th>
                    <th className="px-4 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.bookings.map((row) => (
                    <tr key={row.consignmentId || `${row.invoice}-${row.orderId ?? ""}-${row.createdAt}`} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                        {row.consignmentId || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-indigo-600">
                        {row.invoice || "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold">
                        {row.orderId ? (
                          <Link
                            href={`/orders/${row.orderId}`}
                            className="text-indigo-600 hover:underline"
                          >
                            #{row.orderId}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-slate-800">
                          {row.recipientName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {row.recipientPhone}
                        </p>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-xs text-slate-600" title={row.note || ""}>
                        {row.note || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Chip size="sm" variant="soft" color={stateColor(row.stateLabel)}>
                          <Chip.Label>{row.stateLabel}</Chip.Label>
                        </Chip>
                        {row.webhookStatus && (
                          <p className="mt-1 text-[10px] font-medium text-emerald-600">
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
                        <div className="flex justify-end">
                          <Button
                            size="sm"
                            variant="tertiary"
                            onClick={() =>
                              router.push(
                                `/courier/tracking?mode=cid&q=${encodeURIComponent(row.consignmentId)}`,
                              )
                            }
                          >
                            <Search className="h-3.5 w-3.5" />
                            Track
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                <Truck className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                  {isPending ? "Loading bookings…" : "No active bookings in this state"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Book a new parcel or switch the state filter above.
              </p>
            </div>
          )}

          {data.filter !== "all" && (
            <TablePagination
              page={data.page}
              perPage={20}
              totalPages={data.totalPages}
              totalResults={data.totalResults}
              itemLabel="bookings"
              loading={isPending}
              onPageChange={(page) => load(data.filter, page)}
            />
          )}
        </div>
      </section>
    </div>
  );
}

