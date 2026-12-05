"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchField } from "@heroui/react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import {
  createCancelRequest,
  createReceivedLog,
  recordCourierChange,
  updateCancelRequest,
} from "@/lib/action/operations";
import type {
  CancelRequest,
  CourierChange,
  OperationsPageData,
  ParcelHistory,
  ReceivedLog,
} from "@/types";

type TabKey = "cancel" | "changes" | "received" | "history";
type Data =
  | OperationsPageData<CancelRequest>
  | OperationsPageData<CourierChange>
  | OperationsPageData<ReceivedLog>
  | OperationsPageData<ParcelHistory>;

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: "cancel", label: "Cancel Requests" },
  { key: "changes", label: "COD / Zone / Notes" },
  { key: "received", label: "Received Logs" },
  { key: "history", label: "Delivered History" },
];

const CHANGE_TYPES = [
  { value: "all", label: "All changes" },
  { value: "resend", label: "Resend" },
  { value: "cod", label: "COD change" },
  { value: "zone", label: "Zone change" },
  { value: "note", label: "Parcel note" },
];
const CANCEL_STATUS = [
  { value: "all", label: "All statuses" },
  { value: "requested", label: "Requested" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "completed", label: "Completed" },
];

function queryString(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "" && value !== "all" && value !== 1) {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

export default function CourierOperationsView({
  tab,
  initialData,
  q,
  status,
  type,
}: {
  tab: TabKey;
  initialData: Data;
  q: string;
  status: string;
  type: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(q);
  const [form, setForm] = useState({
    invoice: "",
    consignmentId: "",
    reason: "",
    note: "",
    receiverName: "",
    returnCharge: "",
    oldValue: "",
    newValue: "",
    changeType: "resend",
  });

  const navigate = (next: {
    tab?: TabKey;
    q?: string;
    status?: string;
    type?: string;
    page?: number;
  }) => {
    const query = queryString({
      tab: next.tab ?? tab,
      q: next.q ?? q,
      status: next.status ?? status,
      type: next.type ?? type,
      page: next.page ?? 1,
    });
    startTransition(() => {
      router.push(`/courier/operations${query ? `?${query}` : ""}`);
    });
  };

  const setField = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submitCancel = async () => {
    try {
      await createCancelRequest({
        invoice: form.invoice,
        consignmentId: form.consignmentId,
        reason: form.reason,
        note: form.note,
      });
      toast.success("Cancel request saved.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Request failed.");
    }
  };

  const submitChange = async () => {
    try {
      await recordCourierChange({
        invoice: form.invoice,
        consignmentId: form.consignmentId,
        type: form.changeType,
        oldValue: form.oldValue,
        newValue: form.newValue,
        note: form.note,
      });
      toast.success("Change log saved.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Change failed.");
    }
  };

  const submitReceived = async () => {
    try {
      await createReceivedLog({
        invoice: form.invoice,
        consignmentId: form.consignmentId,
        receiverName: form.receiverName,
        returnCharge: Number(form.returnCharge) || 0,
        note: form.note,
      });
      toast.success("Received log saved.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Received log failed.");
    }
  };

  const updateStatus = async (id: number, next: string) => {
    try {
      await updateCancelRequest({ id, status: next });
      toast.success("Cancel request updated.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Courier operations
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Cancel requests, parcel changes, received scans, and parcel history.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => navigate({ tab: item.key, q: "", page: 1 })}
            className={`rounded-xl border px-3 py-2 text-[11px] font-bold ${
              tab === item.key
                ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab !== "history" && (
        <div className="soft-panel rounded-2xl p-4">
          <h2 className="text-xs font-bold text-slate-800">
            {tab === "cancel"
              ? "New cancel request"
              : tab === "changes"
                ? "Log COD / zone / note change"
                : "Record received parcel"}
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <input
              value={form.invoice}
              onChange={(event) => setField("invoice", event.target.value)}
              placeholder="Invoice / order no."
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
            />
            <input
              value={form.consignmentId}
              onChange={(event) => setField("consignmentId", event.target.value)}
              placeholder="Consignment ID"
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
            />
            {tab === "cancel" && (
              <>
                <input
                  value={form.reason}
                  onChange={(event) => setField("reason", event.target.value)}
                  placeholder="Cancel reason"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
                <input
                  value={form.note}
                  onChange={(event) => setField("note", event.target.value)}
                  placeholder="Note"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
              </>
            )}
            {tab === "changes" && (
              <>
                <FilterSelect
                  hideLabel
                  label="Change type"
                  value={form.changeType}
                  options={[
                    { value: "resend", label: "Resend" },
                    { value: "cod", label: "COD" },
                    { value: "zone", label: "Zone" },
                    { value: "note", label: "Note" },
                  ]}
                  onChange={(value) => setField("changeType", value)}
                />
                <input
                  value={form.oldValue}
                  onChange={(event) => setField("oldValue", event.target.value)}
                  placeholder="Old value"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
                <input
                  value={form.newValue}
                  onChange={(event) => setField("newValue", event.target.value)}
                  placeholder="New value"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
                <input
                  value={form.note}
                  onChange={(event) => setField("note", event.target.value)}
                  placeholder="Note"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
              </>
            )}
            {tab === "received" && (
              <>
                <input
                  value={form.receiverName}
                  onChange={(event) => setField("receiverName", event.target.value)}
                  placeholder="Receiver name"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
                <input
                  value={form.returnCharge}
                  onChange={(event) => setField("returnCharge", event.target.value)}
                  placeholder="Return charge"
                  type="number"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
                <input
                  value={form.note}
                  onChange={(event) => setField("note", event.target.value)}
                  placeholder="Note"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-indigo-400"
                />
              </>
            )}
            <div className="flex items-end">
              <Button
                size="sm"
                variant="primary"
                onClick={
                  tab === "cancel"
                    ? submitCancel
                    : tab === "changes"
                      ? submitChange
                      : submitReceived
                }
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="soft-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <SearchField
            aria-label="Search courier operations"
            className="w-64"
            value={search}
            onChange={setSearch}
            onSubmit={(value) => navigate({ q: value.trim(), page: 1 })}
            onClear={() => navigate({ q: "", page: 1 })}
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Invoice, consignment, reason…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          {tab === "cancel" && (
            <FilterSelect
              hideLabel
              label="Status"
              value={status}
              options={CANCEL_STATUS}
              onChange={(value) => navigate({ status: value, page: 1 })}
            />
          )}
          {tab === "changes" && (
            <FilterSelect
              hideLabel
              label="Change type"
              value={type}
              options={CHANGE_TYPES}
              onChange={(value) => navigate({ type: value, page: 1 })}
            />
          )}
        </div>

        <div className="overflow-x-auto">
          {tab === "cancel" && (
            <table className="w-full min-w-[760px] text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Invoice</th>
                  <th className="px-4 py-3 font-bold">Consignment</th>
                  <th className="px-4 py-3 font-bold">Reason</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold">Requested by</th>
                  <th className="px-4 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(initialData.items as CancelRequest[]).map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">{item.invoice || "—"}</td>
                    <td className="px-4 py-3">{item.consignmentId || "—"}</td>
                    <td className="max-w-[240px] truncate px-4 py-3">{item.reason}</td>
                    <td className="px-4 py-3 capitalize">{item.status}</td>
                    <td className="px-4 py-3">{item.requestedBy || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {item.status === "requested" && (
                          <>
                            <Button size="sm" variant="tertiary" onClick={() => updateStatus(item.id, "approved")}>
                              Approve
                            </Button>
                            <Button size="sm" variant="dangerSoft" onClick={() => updateStatus(item.id, "rejected")}>
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "changes" && (
            <table className="w-full min-w-[720px] text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">When</th>
                  <th className="px-4 py-3 font-bold">Type</th>
                  <th className="px-4 py-3 font-bold">Invoice</th>
                  <th className="px-4 py-3 font-bold">Old → new</th>
                  <th className="px-4 py-3 font-bold">By / note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(initialData.items as CourierChange[]).map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">{new Date(item.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3 capitalize">{item.type.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3">{item.invoice || item.consignmentId || "—"}</td>
                    <td className="px-4 py-3">
                      {item.oldValue || "—"} → {item.newValue || "—"}
                    </td>
                    <td className="px-4 py-3">
                      {item.actorName || "System"}
                      {item.note ? ` · ${item.note}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "received" && (
            <table className="w-full min-w-[720px] text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Received</th>
                  <th className="px-4 py-3 font-bold">Invoice</th>
                  <th className="px-4 py-3 font-bold">Consignment</th>
                  <th className="px-4 py-3 font-bold">Receiver</th>
                  <th className="px-4 py-3 text-right font-bold">Return charge</th>
                  <th className="px-4 py-3 font-bold">Scanned by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(initialData.items as ReceivedLog[]).map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">{new Date(item.receivedAt).toLocaleString()}</td>
                    <td className="px-4 py-3">{item.invoice || "—"}</td>
                    <td className="px-4 py-3">{item.consignmentId || "—"}</td>
                    <td className="px-4 py-3">{item.receiverName || "—"}</td>
                    <td className="px-4 py-3 text-right font-semibold">{item.returnCharge || 0}</td>
                    <td className="px-4 py-3">{item.scannedBy || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "history" && (
            <table className="w-full min-w-[720px] text-left text-[12px]">
              <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Updated</th>
                  <th className="px-4 py-3 font-bold">Invoice</th>
                  <th className="px-4 py-3 font-bold">Consignment</th>
                  <th className="px-4 py-3 font-bold">Recipient</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 text-right font-bold">COD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(initialData.items as ParcelHistory[]).map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">{new Date(item.updatedAt).toLocaleString()}</td>
                    <td className="px-4 py-3">{item.invoice || "—"}</td>
                    <td className="px-4 py-3">{item.consignmentId}</td>
                    <td className="px-4 py-3">{item.recipientName || "—"}</td>
                    <td className="px-4 py-3 capitalize">{item.status.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-right font-semibold">{item.codAmount ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {initialData.items.length === 0 && (
          <p className="px-5 py-8 text-center text-[11px] text-slate-500">
            No records in this tab yet.
          </p>
        )}

        <TablePagination
          page={initialData.page}
          totalPages={initialData.totalPages}
          totalResults={initialData.totalResults}
          perPage={initialData.perPage}
          loading={isPending}
          itemLabel="records"
          onPageChange={(page) => navigate({ page })}
        />
      </div>
    </div>
  );
}
