"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Chip, SearchField } from "@heroui/react";
import { CheckCircle2, Clock, ListTodo, Users } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportCustomerAssignmentsCsv } from "@/lib/action/exports";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import { updateCustomerAssignmentStatus } from "@/lib/action/customers";
import { getErrorMessage } from "@/lib/core/errors";
import type { CustomerAssignmentPageData, DashboardRangeKey } from "@/types";

const STATUS_OPTIONS = [
  { value: "any", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "done", label: "Done" },
];

const SORT_OPTIONS = [
  { value: "created-desc", label: "Newest first" },
  { value: "created-asc", label: "Oldest first" },
  { value: "status", label: "By status" },
];

const RANGE_OPTIONS: Array<{ value: DashboardRangeKey; label: string }> = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "6months", label: "Last 6 months" },
  { value: "1year", label: "Last 12 months" },
  { value: "all", label: "All time" },
];

function buildQuery(
  next: CustomerAssignmentPageData["filters"] & { page: number },
) {
  const params = new URLSearchParams();
  if (next.q) params.set("cq", next.q);
  if (next.status !== "any") params.set("cstatus", next.status);
  if (next.sort !== "created-desc") params.set("csort", next.sort);
  if (next.range !== "all") params.set("crange", next.range);
  if (next.page > 1) params.set("cpage", String(next.page));
  return params.toString();
}

export default function CustomerAssignmentsView({
  data,
  currentUserId,
  isAdmin,
}: {
  data: CustomerAssignmentPageData;
  currentUserId: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(data.filters.q);

  const navigate = (
    next: CustomerAssignmentPageData["filters"] & { page: number },
  ) => {
    const query = buildQuery(next);
    startTransition(() => {
      router.push(`/employees/tasks${query ? `?${query}` : ""}`);
    });
  };

  const markDone = async (id: number) => {
    try {
      await updateCustomerAssignmentStatus(id, "done");
      toast.success("Customer assignment marked done.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update assignment."));
    }
  };

  const cards = [
    { label: "Total", value: data.stats.total, Icon: ListTodo, tone: "text-slate-900" },
    { label: "Done", value: data.stats.done, Icon: CheckCircle2, tone: "text-emerald-600" },
    { label: "Pending", value: data.stats.pending, Icon: Clock, tone: "text-amber-600" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900">Customer assignments</h2>
        </div>
        <ExportCsvButton
          filename={"customer-assignments-" + new Date().toISOString().slice(0, 10) + ".csv"}
          onExport={() =>
            exportCustomerAssignmentsCsv({
              q: data.filters.q,
              status: data.filters.status,
              sort: data.filters.sort,
              range: data.filters.range,
            })
          }
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {card.label}
              </p>
              <card.Icon className="h-4 w-4 text-slate-400" />
            </div>
            <p className={`mt-2 text-2xl font-extrabold tabular-nums ${card.tone}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <SearchField
            name="customerAssignSearch"
            value={search}
            onChange={setSearch}
            onSubmit={(value) =>
              navigate({ ...data.filters, q: value.trim(), page: 1 })
            }
            aria-label="Search customer assignments"
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Customer, note…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <FilterSelect
            label="Status"
            className="w-full sm:w-[150px]"
            value={data.filters.status}
            options={STATUS_OPTIONS}
            onChange={(value) =>
              navigate({ ...data.filters, status: value, page: 1 })
            }
          />
          <FilterSelect
            label="Sort"
            className="w-full sm:w-[150px]"
            value={data.filters.sort}
            options={SORT_OPTIONS}
            onChange={(value) =>
              navigate({ ...data.filters, sort: value, page: 1 })
            }
          />
          <FilterSelect
            label="Duration"
            className="w-full sm:w-[150px]"
            value={data.filters.range}
            options={RANGE_OPTIONS}
            onChange={(value) =>
              navigate({
                ...data.filters,
                range: value as DashboardRangeKey,
                page: 1,
              })
            }
          />
        </div>
      </div>

      <div className="soft-card overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Customer</th>
                <th className="px-4 py-3 font-bold">Note</th>
                <th className="px-4 py-3 font-bold">Assigned to</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">By</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/customers/${encodeURIComponent(row.customerKey)}`}
                      className="text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      {row.customerName || row.customerKey}
                    </Link>
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-slate-600">
                    <span className="line-clamp-2">{row.note || "—"}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.assigneeName || row.assigneeId}
                  </td>
                  <td className="px-4 py-3">
                    <Chip
                      size="sm"
                      variant="soft"
                      color={row.status === "done" ? "success" : "warning"}
                    >
                      <Chip.Label>{row.status}</Chip.Label>
                    </Chip>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {row.createdBy || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(row.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {row.status !== "done" &&
                    (isAdmin || row.assigneeId === currentUserId) ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => markDone(row.id)}
                      >
                        Mark done
                      </Button>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {data.rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No customer assignments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={data.page}
          totalPages={data.totalPages}
          totalResults={data.totalResults}
          perPage={data.perPage}
          loading={isPending}
          itemLabel="assignments"
          onPageChange={(page) => navigate({ ...data.filters, page })}
        />
      </div>
    </div>
  );
}
