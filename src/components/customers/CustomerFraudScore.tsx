"use client";

import { Chip } from "@heroui/react";
import { ShieldAlert } from "lucide-react";
import FormulaHint from "@/components/ui/FormulaHint";
import type { CustomerDetail } from "@/types";

type FraudScore = NonNullable<CustomerDetail["fraudScore"]>;

function riskMeta(score: FraudScore) {
  if (score.deliveryRatio === null) {
    return { label: "No courier history", color: "default" as const };
  }
  if (score.deliveryRatio >= 85) {
    return { label: "Low risk", color: "success" as const };
  }
  if (score.deliveryRatio >= 60) {
    return { label: "Moderate risk", color: "warning" as const };
  }
  return { label: "High risk", color: "danger" as const };
}

function MetricBar({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | null;
  tone: "emerald" | "rose";
}) {
  const width = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500">{label}</span>
        <span className="text-xs font-semibold text-slate-800 tabular-nums">
          {value === null ? "—" : `${value}%`}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${
            tone === "emerald" ? "bg-emerald-500" : "bg-rose-500"
          }`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

export default function CustomerFraudScore({ score }: { score: FraudScore }) {
  const risk = riskMeta(score);

  return (
    <section
      aria-labelledby="courier-score-heading"
      className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            <h2
              id="courier-score-heading"
              className="text-sm font-bold text-slate-900"
            >
              Courier &amp; fraud score
            </h2>
            <FormulaHint
              label="Courier & fraud score"
              formula="Live delivery and cancellation ratios across SteadFast merchants for this phone number."
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Based on SteadFast courier history for{" "}
            {score.totalReports} report{score.totalReports === 1 ? "" : "s"}
            {score.volumeBand ? ` · ${score.volumeBand}` : ""}
          </p>
        </div>
        <Chip size="sm" variant="soft" color={risk.color}>
          <Chip.Label>{risk.label}</Chip.Label>
        </Chip>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <MetricBar
          label="Delivery reliability"
          value={score.deliveryRatio}
          tone="emerald"
        />
        <MetricBar
          label="Cancellation risk"
          value={score.cancellationRatio}
          tone="rose"
        />
        <div>
          <p className="text-[11px] font-medium text-slate-500">
            Courier reports
          </p>
          <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
            {score.totalReports}
          </p>
        </div>
      </div>

      {score.deliveryRatio === null && (
        <p className="mt-3 text-[11px] text-slate-400">
          No SteadFast history yet for this phone number.
        </p>
      )}
    </section>
  );
}
