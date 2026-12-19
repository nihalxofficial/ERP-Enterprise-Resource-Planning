"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Chip, SearchField } from "@heroui/react";
import { CheckCircle2, ClipboardList, Clock, ListTodo, Users } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportOrderAssignmentsCsv } from "@/lib/action/exports";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import { updateAssignmentStatus } from "@/lib/action/orders";
import { updateCustomerAssignmentStatus } from "@/lib/action/customers";
import { getErrorMessage } from "@/lib/core/errors";
import type {
  CustomerAssignmentView,
  DashboardRangeKey,
  OrderAssignmentPageData,
} from "@/types";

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

function buildQuery(next: OrderAssignmentPageData["filters"] & { page: number }) {
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.status !== "any") params.set("status", next.status);
  if (next.sort !== "created-desc") params.set("sort", next.sort);
  if (next.range !== "all") params.set("range", next.range);
  if (next.page > 1) params.set("page", String(next.page));
  return params.toString();
}

export default function OrderAssignmentsView({
  data,
  currentUserId,
  isAdmin,
  customerAssignments = [],
}: {
  data: OrderAssignmentPageData;
  currentUserId: string;
  isAdmin: boolean;
  customerAssignments?: CustomerAssignmentView[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(data.filters.q);

  const navigate = (
    next: OrderAssignmentPageData["filters"] & { page: number },
  ) => {
    const query = buildQuery(next);
    startTransition(() => {
      router.push(`/employees/tasks${query ? `?${query}` : ""}`);
    });
  };

  const markDone = async (orderId: number, assignmentId: number) => {
    try {
      await updateAssignmentStatus(orderId, assignmentId, "done");
      toast.success("Assignment marked done.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update assignment."));
    }
  };

  const markCustomerDone = async (assignment: CustomerAssignmentView) => {
    try {
      await updateCustomerAssignmentStatus(assignment.id, "done");
      toast.success("Customer assignment marked done.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update assignment."));
    }
  };

  const cards = [
    {
      label: "Total tasks",
      value: data.stats.total,
      icon: ListTodo,
      tone: "text-slate-900",
    },
    {
      label: "Done",
      value: data.stats.done,
      icon: CheckCircle2,
      tone: "text-emerald-600",
    },
    {
      label: "Pending",
      value: data.stats.pending,
      icon: Clock,
      tone: "text-amber-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-indigo-600" />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Order assignments
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {isAdmin
              ? "All employees' assigned orders."
              : "Orders assigned to you."}
          </p>
        </div>
        <ExportCsvButton
          filename={"order-assignments-" + new Date().toISOString().slice(0, 10) + ".csv"}
          onExport={() =>
            exportOrderAssignmentsCsv({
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
              <card.icon className="h-4 w-4 text-slate-400" />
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
            name="search"
            value={search}
            onChange={setSearch}
            onSubmit={(value) =>
              navigate({ ...data.filters, q: value.trim(), page: 1 })
            }
            aria-label="Search assignments"
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Search order, customer, note…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <FilterSelect
            label="Status"
            className="w-full sm:w-[160px]"
            value={data.filters.status}
            options={STATUS_OPTIONS}
            onChange={(value) =>
              navigate({ ...data.filters, status: value, page: 1 })
            }
          />
          <FilterSelect
            label="Sort"
            className="w-full sm:w-[160px]"
            value={data.filters.sort}
            options={SORT_OPTIONS}
            onChange={(value) =>
              navigate({ ...data.filters, sort: value, page: 1 })
            }
          />
          <FilterSelect
            label="Duration"
            className="w-full sm:w-[160px]"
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
          <table className="w-full min-w-[860px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Order</th>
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
                      href={`/orders/${row.orderId}`}
                      className="font-mono text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      #{row.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.customerName || "—"}
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-slate-600">
                    <span className="line-clamp-2">{row.note || "—"}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.assigneeName || row.assigneeId}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        row.status === "done"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {row.status}
                    </span>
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
                        onClick={() => markDone(row.orderId, row.id)}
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
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No order assignments found.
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

      {customerAssignments.length > 0 && (
        <div className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-4">
          <h2 className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            Customer assignments ({customerAssignments.length})
          </h2>
          <div className="space-y-2">
            {customerAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/customers/${encodeURIComponent(assignment.customerKey)}`}
                      className="text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      {assignment.customerName || assignment.customerKey}
                    </Link>
                    <Chip
                      size="sm"
                      variant="soft"
                      color={assignment.status === "done" ? "success" : "warning"}
                    >
                      <Chip.Label>{assignment.status}</Chip.Label>
                    </Chip>
                  </div>
                  {assignment.note && (
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      {assignment.note}
                    </p>
                  )}
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    {assignment.assigneeName || assignment.assigneeId}
                    {assignment.createdBy
                      ? ` · by ${assignment.createdBy}`
                      : ""}
                  </p>
                </div>
                {assignment.status !== "done" &&
                  (isAdmin || assignment.assigneeId === currentUserId) && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => markCustomerDone(assignment)}
                    >
                      Mark done
                    </Button>
                  )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
