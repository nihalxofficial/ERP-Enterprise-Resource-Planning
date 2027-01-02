"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, Chip, Input, Label, Modal, TextField } from "@heroui/react";
import { ArrowLeft, Info, RotateCcw, ScanBarcode, Search } from "lucide-react";
import Button from "@/components/ui/Button";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportReturnsCsv } from "@/lib/action/exports";
import FilterSelect from "@/components/ui/FilterSelect";
import {
  createSteadfastReturnRequest,
  loadReturnRequestDetail,
} from "@/lib/action/courier";
import { getErrorMessage } from "@/lib/core/errors";
import type {
  SteadfastReturnRequestDetail,
  SteadfastReturnRequestItem,
} from "@/types";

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

function humanizeStatus(value: string): string {
  if (!value) return "—";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

const TARGET_OPTIONS = [
  { value: "consignmentId", label: "Consignment ID" },
  { value: "invoice", label: "Invoice #" },
  { value: "trackingCode", label: "Tracking Code" },
];

type ChipColor = "success" | "warning" | "accent" | "danger" | "default";

function returnStatusMeta(status: string): {
  label: string;
  color: ChipColor;
} {
  switch (status.trim().toLowerCase()) {
    case "approved":
      return { label: "Approved", color: "success" };
    case "processing":
      return { label: "Processing", color: "accent" };
    case "completed":
      return { label: "Completed", color: "success" };
    case "cancelled":
      return { label: "Cancelled", color: "danger" };
    case "pending":
      return { label: "Pending", color: "warning" };
    default: {
      const label = status.trim();
      return {
        label: label ? label[0].toUpperCase() + label.slice(1) : "Pending",
        color: "default",
      };
    }
  }
}

export default function CourierReturnsView({
  initialRequests,
  page = 1,
  hasNextPage = false,
  loadError = "",
}: {
  initialRequests: SteadfastReturnRequestItem[];
  page?: number;
  hasNextPage?: boolean;
  loadError?: string;
}) {
  const router = useRouter();
  const [requests, setRequests] = useState(initialRequests);
  const [targetType, setTargetType] = useState<
    "consignmentId" | "invoice" | "trackingCode"
  >("consignmentId");
  const [targetValue, setTargetValue] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [scanTarget, setScanTarget] = useState("");
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<SteadfastReturnRequestDetail | null>(
    null,
  );
  const [detailError, setDetailError] = useState("");
  const [selectedRequest, setSelectedRequest] =
    useState<SteadfastReturnRequestItem | null>(null);

  const submit = async () => {
    if (!targetValue.trim()) {
      setError("Enter a Consignment ID, Invoice, or Tracking Code.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = await createSteadfastReturnRequest({
        [targetType]: targetValue.trim(),
        reason: reason.trim(),
      });

      setRequests((current) => [payload, ...current]);
      setScanTarget(targetValue.trim());
      setTargetValue("");
      setReason("");
      setSuccess(
        `Return request submitted to SteadFast. Status: ${returnStatusMeta(payload.status).label}.`,
      );
      router.refresh();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Return request failed."));
    } finally {
      setSaving(false);
    }
  };

  const trackingTarget = (request: {
    consignmentId?: string | null;
    invoice?: string | null;
    trackingCode?: string | null;
  }) => {
    if (request.invoice) {
      return { mode: "invoice" as const, value: request.invoice };
    }
    if (request.consignmentId) {
      return { mode: "cid" as const, value: request.consignmentId };
    }
    if (request.trackingCode) {
      return { mode: "tracking" as const, value: request.trackingCode };
    }
    return null;
  };

  const trackRequest = (request: {
    consignmentId?: string | null;
    invoice?: string | null;
    trackingCode?: string | null;
  }) => {
    const target = trackingTarget(request);
    if (!target) return;
    router.push(
      `/courier/tracking?mode=${target.mode}&q=${encodeURIComponent(target.value)}`,
    );
  };

  const openDetail = async (request: SteadfastReturnRequestItem) => {
    setSelectedRequest(request);
    setDetailOpen(true);
    setDetail(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const data = await loadReturnRequestDetail(request.id);
      setDetail(data);
    } catch (requestError) {
      setDetailError(
        getErrorMessage(
          requestError,
          "Return request details could not be loaded.",
        ),
      );
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Button variant="ghost" size="sm" href="/courier">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to bookings
          </Button>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Return requests
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Request a parcel return before delivery and view SteadFast return
            requests.
          </p>
        </div>
        <ExportCsvButton
          filename={`returns-${new Date().toISOString().slice(0, 10)}.csv`}
          onExport={exportReturnsCsv}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <RotateCcw className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">
              Create return request
            </h2>
          </div>

          <div className="space-y-4">
            <FilterSelect
              label="Identify parcel by"
              value={targetType}
              options={TARGET_OPTIONS}
              className="w-full"
              onChange={(value) =>
                setTargetType(
                  value as "consignmentId" | "invoice" | "trackingCode",
                )
              }
            />

            <TextField
              isRequired
              name="targetValue"
              value={targetValue}
              onChange={setTargetValue}
            >
              <Label>Value</Label>
              <Input placeholder="Enter ID, invoice, or tracking code" />
            </TextField>

            <TextField name="reason" value={reason} onChange={setReason}>
              <Label>Reason (optional)</Label>
              <Input placeholder="e.g. Customer cancelled" />
            </TextField>

            {error && (
              <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                {error}
              </Card>
            )}

            {success && (
              <Card className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[11px] text-emerald-700 shadow-none">
                {success}
              </Card>
            )}

            <Button
              variant="courier"
              className="w-full"
              isPending={saving}
              onClick={submit}
            >
              <RotateCcw />
              Submit return request
            </Button>

            {scanTarget && (
              <Button
                variant="warning"
                className="w-full"
                href={`/courier/scan?q=${encodeURIComponent(scanTarget)}`}
              >
                <ScanBarcode />
                Scan returned parcel
              </Button>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">
              SteadFast return queue
            </h2>
            <Chip size="sm" variant="soft">
              <Chip.Label>{requests.length} requests</Chip.Label>
            </Chip>
          </div>

          {loadError ? (
            <div className="space-y-3 p-6 text-center">
              <p className="text-xs font-medium text-rose-700">{loadError}</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => router.refresh()}
              >
                Retry
              </Button>
            </div>
          ) : requests.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              No return requests found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table
                aria-label="SteadFast return requests"
                className="w-full min-w-[760px] text-left text-sm"
              >
                <thead>
                  <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <th className="px-4 py-3 font-bold">Request</th>
                    <th className="px-4 py-3 font-bold">Order</th>
                    <th className="px-4 py-3 font-bold">Consignment</th>
                    <th className="px-4 py-3 font-bold">Reason</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold">Created</th>
                    <th className="px-4 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((item, idx) => {
                    const status = returnStatusMeta(item.status);
                    return (
                      <tr
                        key={`${item.id}-${idx}`}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-700">
                          #{item.id}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold">
                          {item.orderId ? (
                            <Link
                              href={`/orders/${item.orderId}`}
                              className="text-indigo-600 hover:underline"
                            >
                              #{item.orderId}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                          {item.consignmentId || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {item.reason}
                        </td>
                        <td className="px-4 py-3">
                          <Chip size="sm" variant="soft" color={status.color}>
                            <Chip.Label>{status.label}</Chip.Label>
                          </Chip>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-500">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="tertiary"
                              aria-label={`Details for return request ${item.id}`}
                              onClick={() => openDetail(item)}
                            >
                              <Info className="h-3.5 w-3.5" />
                              Details
                            </Button>
                            <Button
                              size="sm"
                              variant="tertiary"
                              disabled={
                                !item.consignmentId &&
                                !item.invoice &&
                                !item.trackingCode
                              }
                              aria-label={`Track ${item.consignmentId || item.invoice || item.trackingCode || item.id}`}
                              onClick={() => trackRequest(item)}
                            >
                              <Search className="h-3.5 w-3.5" />
                              Track
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!loadError && (page > 1 || hasNextPage) && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
              <span>Page {page}</span>
              <div className="flex items-center gap-3">
                {page > 1 && (
                  <Link
                    href={
                      page - 1 > 1
                        ? `/courier/returns?page=${page - 1}`
                        : "/courier/returns"
                    }
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    Previous
                  </Link>
                )}
                {hasNextPage && (
                  <Link
                    href={`/courier/returns?page=${page + 1}`}
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal.Backdrop
        isOpen={detailOpen}
        onOpenChange={(open) => {
          if (!open) {
            setDetailOpen(false);
          }
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[680px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>
                Return request #{selectedRequest?.id ?? "—"}
              </Modal.Heading>
              <p className="text-[11px] text-slate-500">
                SteadFast return request and parcel details.
              </p>
            </Modal.Header>
            <Modal.Body>
              {detailLoading ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  Loading return request details...
                </p>
              ) : detailError ? (
                <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                  {detailError}
                </Card>
              ) : detail ? (
                <div className="space-y-4 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Status
                      </p>
                      <Chip
                        size="sm"
                        variant="soft"
                        color={returnStatusMeta(detail.status).color}
                        className="mt-1"
                      >
                        <Chip.Label>
                          {returnStatusMeta(detail.status).label}
                        </Chip.Label>
                      </Chip>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Return ID
                      </p>
                      <p className="mt-1 font-mono font-semibold text-slate-800">
                        #{detail.id}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Consignment
                      </p>
                      <p className="mt-1 font-mono text-slate-700">
                        {detail.consignmentId || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Invoice
                      </p>
                      <p className="mt-1 font-mono text-slate-700">
                        {detail.invoice || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Tracking code
                      </p>
                      <p className="mt-1 font-mono text-slate-700">
                        {detail.trackingCode || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Created
                      </p>
                      <p className="mt-1 text-slate-700">
                        {formatDate(detail.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Updated
                      </p>
                      <p className="mt-1 text-slate-700">
                        {formatDate(detail.updatedAt)}
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Reason
                      </p>
                      <p className="mt-1 text-slate-700">
                        {detail.reason || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Parcel
                    </h3>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <p>
                        <span className="text-slate-500">Recipient: </span>
                        {detail.parcel.recipientName || "—"}
                      </p>
                      <p>
                        <span className="text-slate-500">Phone: </span>
                        {detail.parcel.recipientPhone || "—"}
                      </p>
                      <p className="sm:col-span-2">
                        <span className="text-slate-500">Address: </span>
                        {detail.parcel.recipientAddress || "—"}
                      </p>
                      <p>
                        <span className="text-slate-500">COD: </span>
                        {detail.parcel.codAmount.toLocaleString("en-US")}
                      </p>
                      <p>
                        <span className="text-slate-500">Delivery: </span>
                        {humanizeStatus(detail.parcel.deliveryStatus)}
                      </p>
                      <p>
                        <span className="text-slate-500">Return: </span>
                        {humanizeStatus(detail.parcel.returnStatus)}
                      </p>
                      <p>
                        <span className="text-slate-500">Parcel invoice: </span>
                        {detail.parcel.invoice || "—"}
                      </p>
                      <p>
                        <span className="text-slate-500">
                          Parcel tracking:{" "}
                        </span>
                        {detail.parcel.trackingCode || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="secondary"
                      disabled={!trackingTarget(detail)}
                      onClick={() => trackRequest(detail)}
                    >
                      <Search className="h-3.5 w-3.5" />
                      Track parcel
                    </Button>
                  </div>
                </div>
              ) : null}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}

