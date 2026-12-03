"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Chip } from "@heroui/react";
import { Plus, RefreshCw, Search, Truck } from "lucide-react";
import Button from "@/components/ui/Button";
import DbNotice from "@/components/ui/DbNotice";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import { formatMoney } from "@/lib/format";
import CourierStats from "./CourierStats";
import type { CourierBookingsPageData, CourierStateFilter } from "@/types";

const STATE_OPTIONS = [
  { value: "all", label: "All active states" },
  { value: "in_review", label: "In review" },
  { value: "delivery_processing", label: "Delivery processing" },
  { value: "cod_processing", label: "COD processing" },
  { value: "return_requests", label: "Return requests" },
];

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
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async (filter: CourierStateFilter, page = 1) => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("state", filter);
      if (page > 1) params.set("page", String(page));

      const response = await fetch(`/api/courier?${params.toString()}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as CourierBookingsPageData & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Bookings could not be loaded.");
      }

      setData(payload);
      const urlQuery = params.toString();
      window.history.replaceState(
        null,
        "",
        `/courier${urlQuery ? `?${urlQuery}` : ""}`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Bookings could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Courier
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            SteadFast bookings &amp; live parcel states · {data.totalResults} in this view
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => load(data.filter, data.page)}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="primary"
            onClick={() => router.push("/courier/add")}
          >
            <Plus className="h-3.5 w-3.5" />
            Add booking
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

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

      <DbNotice message="SteadFast API only lists active states (In Review, Delivery Processing, COD Processing, Return Requests). Saving old delivered booking history permanently requires a database + webhook sync." />

      <section aria-labelledby="all-bookings-heading">
        <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 id="all-bookings-heading" className="text-sm font-bold text-slate-900">
                All Bookings
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Active SteadFast parcels by state
              </p>
            </div>

            <FilterSelect
              hideLabel
              label="Parcel state"
              value={data.filter}
              options={STATE_OPTIONS}
              className="w-52"
              onChange={(value) => load(value as CourierStateFilter, 1)}
            />
          </div>
          {data.bookings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50/80 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <th className="px-4 py-3 font-bold">Consignment</th>
                    <th className="px-4 py-3 font-bold">Invoice</th>
                    <th className="px-4 py-3 font-bold">Recipient</th>
                    <th className="px-4 py-3 font-bold">State</th>
                    <th className="px-4 py-3 text-right font-bold">COD</th>
                    <th className="px-4 py-3 font-bold">Created</th>
                    <th className="px-4 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.bookings.map((row) => (
                    <tr key={`${row.consignmentId}-${row.invoice}`} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                        {row.consignmentId || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-indigo-600">
                        {row.invoice || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-slate-800">
                          {row.recipientName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {row.recipientPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Chip size="sm" variant="soft" color="accent">
                          <Chip.Label>{row.stateLabel}</Chip.Label>
                        </Chip>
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
                {loading ? "Loading bookings…" : "No active bookings in this state"}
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
              loading={loading}
              onPageChange={(page) => load(data.filter, page)}
            />
          )}
        </div>
      </section>
    </div>
  );
}
