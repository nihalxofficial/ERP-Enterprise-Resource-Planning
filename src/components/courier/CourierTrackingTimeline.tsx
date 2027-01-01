import {
  CheckCircle2,
  Clock,
  MapPin,
  RotateCcw,
  Truck,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface TrackingStep {
  text: string;
  createdAt: string;
}

type StepTone = "success" | "danger" | "warning" | "progress" | "neutral";

const TONE_STYLES: Record<
  StepTone,
  {
    iconBox: string;
    line: string;
    badge: string;
    card: string;
  }
> = {
  success: {
    iconBox: "border-emerald-200 bg-emerald-50 text-emerald-600",
    line: "bg-gradient-to-b from-emerald-300 via-emerald-200 to-slate-200",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    card: "border-emerald-200/80 bg-emerald-50/40 shadow-sm",
  },
  danger: {
    iconBox: "border-rose-200 bg-rose-50 text-rose-600",
    line: "bg-gradient-to-b from-rose-300 via-rose-200 to-slate-200",
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    card: "border-rose-200/80 bg-rose-50/40 shadow-sm",
  },
  warning: {
    iconBox: "border-amber-200 bg-amber-50 text-amber-600",
    line: "bg-gradient-to-b from-amber-300 via-amber-200 to-slate-200",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    card: "border-amber-200/80 bg-amber-50/40 shadow-sm",
  },
  progress: {
    iconBox: "border-indigo-200 bg-indigo-50 text-indigo-600",
    line: "bg-gradient-to-b from-indigo-300 via-indigo-200 to-slate-200",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-700",
    card: "border-indigo-200/80 bg-indigo-50/40 shadow-sm",
  },
  neutral: {
    iconBox: "border-slate-200 bg-slate-50 text-slate-500",
    line: "bg-slate-200",
    badge: "border-slate-200 bg-slate-50 text-slate-600",
    card: "border-slate-200/80 bg-white"
  },
};

function stepMeta(text: string): { tone: StepTone; Icon: LucideIcon } {
  const value = text.toLowerCase();
  if (/cancel|failed|exceptional|reject/.test(value)) {
    return { tone: "danger", Icon: XCircle };
  }
  if (/return/.test(value)) {
    return { tone: "warning", Icon: RotateCcw };
  }
  if (/approval|pending|hold|review/.test(value)) {
    return { tone: "warning", Icon: Clock };
  }
  if (/delivered|completed|success/.test(value)) {
    return { tone: "success", Icon: CheckCircle2 };
  }
  if (/transit|rider|dispatch|processing|pickup|out for delivery|shipped/.test(value)) {
    return { tone: "progress", Icon: Truck };
  }
  return { tone: "neutral", Icon: MapPin };
}

function stepTimeMs(step: TrackingStep): number {
  const time = new Date(step.createdAt).getTime();
  return Number.isFinite(time) ? time : Number.NEGATIVE_INFINITY;
}

export function orderTrackingSteps(steps: TrackingStep[]): TrackingStep[] {
  return [...steps].sort((left, right) => stepTimeMs(right) - stepTimeMs(left));
}

export function formatTrackingTime(value: string): {
  date: string;
  time: string;
  full: string;
} {
  if (!value) return { date: "", time: "", full: "" };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { date: value, time: "", full: value };
  }
  const dateLabel = date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeLabel = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return {
    date: dateLabel,
    time: timeLabel,
    full: `${dateLabel} · ${timeLabel}`,
  };
}

export default function CourierTrackingTimeline({
  steps,
}: {
  steps: TrackingStep[];
}) {
  return (
    <ol className="mt-5" aria-label="Tracking updates, newest first">
      {steps.map((step, index) => {
        const meta = stepMeta(step.text);
        const { Icon } = meta;
        const tone = TONE_STYLES[meta.tone];
        const isLatest = index === 0;
        const isLast = index === steps.length - 1;
        const time = formatTrackingTime(step.createdAt);
        const lineClass = isLatest ? tone.line : "bg-gradient-to-b from-slate-200 to-slate-100";
        return (
          <li
            key={`${step.createdAt}-${index}`}
            className="flex gap-3 pb-4 last:pb-0"
          >
            <div className="relative flex w-9 shrink-0 justify-center">
              <span
                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-xl border ${tone.iconBox}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
              {!isLast && (
                <span
                  className={`absolute -bottom-4 left-1/2 top-9 w-[2px] -translate-x-1/2 rounded-full ${lineClass}`}
                  aria-hidden="true"
                />
              )}
            </div>

            <div
              className={`min-w-0 flex-1 rounded-xl border px-3.5 py-3 ${
                isLatest ? tone.card : "border-slate-200/80 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                <div className="min-w-0 flex-1">
                  {isLatest && (
                    <span
                      className={`mb-1.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] ${tone.badge}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-current"
                        aria-hidden="true"
                      />
                      Latest update
                    </span>
                  )}
                  <p
                    className={`break-words text-[13px] leading-relaxed ${
                      isLatest
                        ? "font-semibold text-slate-900"
                        : "font-medium text-slate-700"
                    }`}
                  >
                    {step.text || "Status update"}
                  </p>
                </div>

                {(time.date || time.time) && (
                  <time
                    dateTime={step.createdAt || undefined}
                    title={time.full}
                    className="shrink-0 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-right"
                  >
                    <span className="block text-[9px] font-bold uppercase tracking-[0.1em] text-slate-500">
                      {time.date}
                    </span>
                    {time.time && (
                      <span className="mt-0.5 block font-mono text-[11px] font-semibold tabular-nums text-slate-700">
                        {time.time}
                      </span>
                    )}
                  </time>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
