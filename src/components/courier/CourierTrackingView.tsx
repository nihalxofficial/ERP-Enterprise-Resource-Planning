"use client";

import { useState } from "react";
import { Chip, Input, Label, TextField } from "@heroui/react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import CourierTrackingTimeline, {
  formatTrackingTime,
  orderTrackingSteps,
} from "@/components/courier/CourierTrackingTimeline";
import { lookupSteadfastTrackingSafe } from "@/lib/action/courier";
import { getErrorMessage } from "@/lib/core/errors";
import type { SteadfastTrackingResult } from "@/types";

type TrackingMode = "cid" | "invoice" | "tracking";
type ChipColor = "default" | "accent" | "success" | "warning" | "danger";
type StatusTone = "success" | "warning" | "danger" | "neutral";

const MODE_OPTIONS = [
  { value: "cid", label: "Consignment ID" },
  { value: "invoice", label: "Invoice / Order #" },
  { value: "tracking", label: "Tracking Code" },
];

const MODE_LABELS: Record<TrackingMode, string> = {
  cid: "Consignment ID",
  invoice: "Invoice / Order #",
  tracking: "Tracking code",
};

const MODE_PLACEHOLDERS: Record<TrackingMode, string> = {
  cid: "Enter consignment ID",
  invoice: "Enter invoice or order number",
  tracking: "Enter tracking code",
};

const STATUS_TONES: Record<
  StatusTone,
  { surface: string; icon: string; eyebrow: string }
> = {
  success: {
    surface: "border-emerald-200/80 bg-emerald-50/60",
    icon: "border-emerald-200 bg-white text-emerald-600",
    eyebrow: "text-emerald-700",
  },
  warning: {
    surface: "border-amber-200/80 bg-amber-50/60",
    icon: "border-amber-200 bg-white text-amber-600",
    eyebrow: "text-amber-700",
  },
  danger: {
    surface: "border-rose-200/80 bg-rose-50/60",
    icon: "border-rose-200 bg-white text-rose-600",
    eyebrow: "text-rose-700",
  },
  neutral: {
    surface: "border-slate-200 bg-slate-50/80",
    icon: "border-slate-200 bg-white text-slate-600",
    eyebrow: "text-slate-500",
  },
};

function humanizeStatus(value: string): string {
  if (!value) return "—";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function deliveryStatusMeta(status: string): {
  label: string;
  color: ChipColor;
  tone: StatusTone;
  Icon: LucideIcon;
} {
  switch (status.trim().toLowerCase()) {
    case "delivered":
      return {
        label: "Delivered",
        color: "success",
        tone: "success",
        Icon: CheckCircle2,
      };
    case "partial_delivered":
      return {
        label: "Partial Delivered",
        color: "warning",
        tone: "warning",
        Icon: Package,
      };
    case "cancelled":
      return {
        label: "Cancelled",
        color: "danger",
        tone: "danger",
        Icon: XCircle,
      };
    case "in_review":
      return {
        label: "In Review",
        color: "default",
        tone: "neutral",
        Icon: Clock,
      };
    case "pending":
      return {
        label: "Delivery Processing",
        color: "warning",
        tone: "warning",
        Icon: Truck,
      };
    case "hold":
      return {
        label: "On Hold",
        color: "warning",
        tone: "warning",
        Icon: Clock,
      };
    case "delivered_approval_pending":
      return {
        label: "Delivered (approval pending)",
        color: "warning",
        tone: "warning",
        Icon: Clock,
      };
    case "partial_delivered_approval_pending":
      return {
        label: "Partial Delivered (approval pending)",
        color: "warning",
        tone: "warning",
        Icon: Clock,
      };
    case "cancelled_approval_pending":
      return {
        label: "Cancelled (approval pending)",
        color: "warning",
        tone: "warning",
        Icon: Clock,
      };
    case "unknown_approval_pending":
      return {
        label: "Unknown (approval pending)",
        color: "warning",
        tone: "warning",
        Icon: Clock,
      };
    case "exceptional":
      return {
        label: "Exceptional",
        color: "danger",
        tone: "danger",
        Icon: XCircle,
      };
    case "unknown":
      return {
        label: "Unknown",
        color: "default",
        tone: "neutral",
        Icon: MapPin,
      };
    default:
      return {
        label: humanizeStatus(status),
        color: "default",
        tone: "neutral",
        Icon: MapPin,
      };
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
  const normalized = status.trim().toLowerCase();
  const label = RETURN_STATUS_LABELS[normalized] ?? humanizeStatus(status);
  return {
    label,
    color: normalized.endsWith("_return_received") ? "success" : "warning",
  };
}

function TrackingField({
  label,
  value,
  mono = true,
}: {
  label: string;
  value?: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400">
        {label}
      </dt>
      <dd
        className={`mt-0.5 break-all text-xs font-semibold text-slate-800 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value || "—"}
      </dd>
    </div>
  );
}

export default function CourierTrackingView({
  initialMode = "invoice",
  initialQuery = "",
  initialResult = null,
}: {
  initialMode?: TrackingMode;
  initialQuery?: string;
  initialResult?: SteadfastTrackingResult | null;
}) {
  const [mode, setMode] = useState<TrackingMode>(initialMode);
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<SteadfastTrackingResult | null>(
    initialResult,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async () => {
    const value = query.trim();
    if (!value) {
      setError("Enter a Consignment ID, Invoice, or Tracking Code.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ mode, q: value });
      const response = await lookupSteadfastTrackingSafe(mode, value);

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

  const steps = result ? orderTrackingSteps(result.steps) : [];
  const latestStep = steps[0];
  const deliveryMeta = result
    ? deliveryStatusMeta(result.deliveryStatus)
    : null;
  const DeliveryIcon = deliveryMeta?.Icon ?? MapPin;
  const latestTime = latestStep
    ? formatTrackingTime(latestStep.createdAt)
    : { date: "", time: "", full: "" };
  const displayInvoice =
    result?.invoice ?? (result?.mode === "invoice" ? result.query : "");
  const displayConsignment =
    result?.consignmentId ?? (result?.mode === "cid" ? result.query : "");
  const displayTracking =
    result?.trackingCode ?? (result?.mode === "tracking" ? result.query : "");

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button variant="ghost" size="sm" href="/courier">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to bookings
          </Button>
          <div className="mt-2 flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Parcel tracking
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Follow every SteadFast movement with a clear, timestamped
                timeline.
              </p>
            </div>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
          <span
            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          Live SteadFast data
        </span>
      </div>

      <form
        className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-4 sm:p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <FilterSelect
            label="Lookup by"
            value={mode}
            options={MODE_OPTIONS}
            className="w-full sm:w-48"
            onChange={(value) => setMode(value as TrackingMode)}
          />

          <div className="flex-1">
            <TextField name="query" value={query} onChange={setQuery}>
              <Label>Value</Label>
              <Input placeholder={MODE_PLACEHOLDERS[mode]} />
            </TextField>
          </div>

          <Button variant="info" type="submit" isPending={loading}>
            <Search />
            {loading ? "Tracking…" : "Track"}
          </Button>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
          <AlertCircle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          Search by invoice, consignment ID, or tracking code. SteadFast
          responses are cached for 60 seconds.
        </p>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs leading-relaxed text-rose-700"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>{error}</p>
        </div>
      )}

      {!result && !error && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-sm font-bold text-slate-900">
            Ready to track a parcel
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            Enter an identifier above to see the current delivery status,
            return status, and every timestamped update from SteadFast.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {MODE_OPTIONS.map((option) => (
              <span
                key={option.value}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600"
              >
                {option.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {result && deliveryMeta && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section
            className="soft-card min-w-0 rounded-2xl border border-slate-200/70 bg-white/90 p-5 lg:order-1"
            aria-labelledby="tracking-timeline-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">
                  Journey
                </p>
                <h2
                  id="tracking-timeline-heading"
                  className="mt-1 text-base font-bold text-slate-900"
                >
                  Tracking timeline
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Newest update first · each step keeps its original timestamp
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {steps.length} update{steps.length === 1 ? "" : "s"}
              </span>
            </div>

            {steps.length > 0 ? (
              <CourierTrackingTimeline steps={steps} />
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
                <Clock
                  className="mx-auto h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <p className="mt-2 text-xs font-semibold text-slate-700">
                  No tracking steps yet
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  SteadFast has not returned any timeline updates for this
                  parcel.
                </p>
              </div>
            )}
          </section>

          <aside className="space-y-4 lg:order-2 lg:sticky lg:top-4 lg:self-start">
            <section
              className="soft-card rounded-2xl border border-slate-200/70 bg-white/90 p-5"
              aria-labelledby="tracking-summary-heading"
            >
              <h2 id="tracking-summary-heading" className="sr-only">
                Parcel summary
              </h2>

              <div
                className={`rounded-xl border p-4 ${STATUS_TONES[deliveryMeta.tone].surface}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${STATUS_TONES[deliveryMeta.tone].icon}`}
                    aria-hidden="true"
                  >
                    <DeliveryIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-[9px] font-bold uppercase tracking-[0.16em] ${STATUS_TONES[deliveryMeta.tone].eyebrow}`}
                    >
                      Current status
                    </p>
                    <p className="mt-0.5 text-base font-bold leading-snug text-slate-900">
                      {deliveryMeta.label}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {latestStep
                        ? `Last update${latestTime.full ? ` · ${latestTime.full}` : ""}`
                        : "Waiting for the first tracking update"}
                    </p>
                  </div>
                </div>
              </div>

              {result.returnStatus && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200/70 bg-amber-50/50 px-3 py-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-amber-800">
                    Return status
                  </span>
                  <Chip
                    size="sm"
                    color={returnStatusMeta(result.returnStatus).color}
                    variant="soft"
                  >
                    <Chip.Label className="text-right">
                      {returnStatusMeta(result.returnStatus).label}
                    </Chip.Label>
                  </Chip>
                </div>
              )}

              <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                <TrackingField label="Invoice" value={displayInvoice} />
                <TrackingField label="Consignment" value={displayConsignment} />
                <TrackingField label="Tracking code" value={displayTracking} />
                <TrackingField
                  label="Lookup"
                  value={`${MODE_LABELS[result.mode]} · ${result.query}`}
                  mono={false}
                />
              </dl>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
                SteadFast live status · 60s cache
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
