"use client";

import { useState } from "react";
import { Card, Chip, Input, Label, TextField } from "@heroui/react";
import { ArrowLeft, MapPin, Search } from "lucide-react";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { lookupSteadfastTrackingSafe } from "@/lib/action/courier";
import { getErrorMessage } from "@/lib/core/errors";
import type { SteadfastTrackingResult } from "@/types";

const MODE_OPTIONS = [
  { value: "cid", label: "Consignment ID" },
  { value: "invoice", label: "Invoice / Order #" },
  { value: "tracking", label: "Tracking Code" },
];

type ChipColor = "default" | "accent" | "success" | "warning" | "danger";

function humanizeStatus(value: string): string {
  if (!value) return "—";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function deliveryStatusMeta(status: string): {
  label: string;
  color: ChipColor;
} {
  switch (status.trim().toLowerCase()) {
    case "delivered":
      return { label: "Delivered", color: "success" };
    case "partial_delivered":
      return { label: "Partial Delivered", color: "warning" };
    case "cancelled":
      return { label: "Cancelled", color: "danger" };
    case "in_review":
      return { label: "In Review", color: "default" };
    case "pending":
      return { label: "Pending", color: "warning" };
    case "hold":
      return { label: "On Hold", color: "warning" };
    case "delivered_approval_pending":
      return { label: "Delivered (approval pending)", color: "warning" };
    case "partial_delivered_approval_pending":
      return {
        label: "Partial Delivered (approval pending)",
        color: "warning",
      };
    case "cancelled_approval_pending":
      return { label: "Cancelled (approval pending)", color: "warning" };
    case "unknown_approval_pending":
      return { label: "Unknown (approval pending)", color: "warning" };
    case "exceptional":
      return { label: "Exceptional", color: "danger" };
    case "unknown":
      return { label: "Unknown", color: "default" };
    default:
      return { label: humanizeStatus(status), color: "default" };
  }
}

const RETURN_STATUS_LABELS: Record<string, string> = {
  partial_delivered_return_proccessing: "Partial Delivered — Return Processing",
  partial_delivered_return_processing: "Partial Delivered — Return Processing",
  partial_delivered_return_rider_assigned:
    "Partial Delivered — Rider Assigned",
  partial_delivered_return_received: "Partial Delivered — Return Received",
  cancelled_return_proccessing: "Cancelled — Return Processing",
  cancelled_return_processing: "Cancelled — Return Processing",
  cancelled_return_rider_assigned: "Cancelled — Rider Assigned",
  cancelled_return_received: "Cancelled — Return Received",
};

function returnStatusMeta(status: string): {
  label: string;
  color: ChipColor;
} {
  const label =
    RETURN_STATUS_LABELS[status.trim().toLowerCase()] ??
    humanizeStatus(status);
  return { label, color: "warning" };
}

export default function CourierTrackingView({
  initialMode = "cid",
  initialQuery = "",
  initialResult = null,
}: {
  initialMode?: "cid" | "invoice" | "tracking";
  initialQuery?: string;
  initialResult?: SteadfastTrackingResult | null;
}) {
  const [mode, setMode] = useState<"cid" | "invoice" | "tracking">(initialMode);
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<SteadfastTrackingResult | null>(
    initialResult,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async () => {
    if (!query.trim()) {
      setError("Enter a Consignment ID, Invoice, or Tracking Code.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ mode, q: query.trim() });
      const response = await lookupSteadfastTrackingSafe(mode, query.trim());

      if (!response.ok) {
        setResult(null);
        setError(response.error);
        return;
      }

      setResult(response.data);
      window.history.replaceState(
        null,
        "",
        `/courier/tracking?${params.toString()}`,
      );
    } catch (requestError) {
      setResult(null);
      setError(
        getErrorMessage(
          requestError,
          "Tracking status could not be loaded.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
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
          Parcel tracking
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Check live SteadFast delivery &amp; return status by Consignment ID, Invoice, or Tracking Code.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <FilterSelect
            label="Lookup by"
            value={mode}
            options={MODE_OPTIONS}
            className="w-full sm:w-48"
            onChange={(value) =>
              setMode(value as "cid" | "invoice" | "tracking")
            }
          />

          <div className="flex-1">
            <TextField name="query" value={query} onChange={setQuery}>
              <Label>Value</Label>
              <Input placeholder="Enter ID, invoice, or tracking code" />
            </TextField>
          </div>

          <Button variant="primary" isPending={loading} onClick={search}>
            <Search className="h-3.5 w-3.5" />
            Track
          </Button>
        </div>
      </div>

      {error && (
        <Card className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 shadow-none">
          {error}
        </Card>
      )}

      {result && (
        <div className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {result.mode.toUpperCase()}: {result.query}
                </p>
                <p className="text-[11px] text-slate-500">
                  Live SteadFast status (60s API cache)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Chip
                size="sm"
                color={deliveryStatusMeta(result.deliveryStatus).color}
                variant="soft"
              >
                <Chip.Label>
                  {deliveryStatusMeta(result.deliveryStatus).label}
                </Chip.Label>
              </Chip>
              {result.returnStatus && (
                <Chip
                  size="sm"
                  color={returnStatusMeta(result.returnStatus).color}
                  variant="soft"
                >
                  <Chip.Label>
                    {returnStatusMeta(result.returnStatus).label}
                  </Chip.Label>
                </Chip>
              )}
            </div>
          </div>

          <div className="grid gap-2 text-[11px] text-slate-600 sm:grid-cols-3">
            {result.consignmentId && (
              <p>
                Consignment:{" "}
                <span className="font-mono">{result.consignmentId}</span>
              </p>
            )}
            {result.invoice && (
              <p>
                Invoice: <span className="font-mono">{result.invoice}</span>
              </p>
            )}
            {result.trackingCode && (
              <p>
                Tracking: <span className="font-mono">{result.trackingCode}</span>
              </p>
            )}
          </div>

          {result.steps.length > 0 ? (
            <div className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tracking timeline
              </h2>
              <div className="space-y-2">
                {result.steps.map((step, index) => (
                  <div
                    key={`${step.createdAt}-${index}`}
                    className="flex items-start justify-between gap-4 soft-inset rounded-xl border border-slate-200/70 bg-white/70 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-medium text-slate-800">
                      {step.text}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      {step.createdAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              {result.mode === "invoice"
                ? "No detailed step history returned for this invoice."
                : "Use Invoice lookup to view the full step-by-step timeline."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
