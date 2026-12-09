"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Chip, Input, Label, TextField } from "@heroui/react";
import { ArrowLeft, RotateCcw, Search } from "lucide-react";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { createSteadfastReturnRequest } from "@/lib/action/courier";
import { getErrorMessage } from "@/lib/core/errors";
import type { SteadfastReturnRequestItem } from "@/types";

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
}: {
  initialRequests: SteadfastReturnRequestItem[];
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
      setError(
        getErrorMessage(requestError, "Return request failed."),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          href="/courier"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to bookings
        </Button>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Return requests
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Request a parcel return before delivery and view SteadFast return requests.
        </p>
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
              variant="primary"
              className="w-full"
              isPending={saving}
              onClick={submit}
            >
              Submit return request
            </Button>

            {scanTarget && (
              <Button
                variant="secondary"
                className="w-full"
                href={`/courier/scan?q=${encodeURIComponent(scanTarget)}`}
              >
                <Search className="h-3.5 w-3.5" />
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

          {requests.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              No return requests found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table
                aria-label="SteadFast return requests"
                className="w-full min-w-[580px] text-left text-sm"
              >
                <thead>
                  <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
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
                      <tr key={`${item.id}-${idx}`} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                          {item.consignmentId || `#${item.id}`}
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
                          <div className="flex justify-end">
                            <Button
                              size="sm"
                              variant="tertiary"
                              disabled={!item.consignmentId}
                              aria-label={`Track ${item.consignmentId || item.id}`}
                              onClick={() =>
                                router.push(
                                  `/courier/tracking?mode=cid&q=${encodeURIComponent(item.consignmentId)}`,
                                )
                              }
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
        </div>
      </div>
    </div>
  );
}
