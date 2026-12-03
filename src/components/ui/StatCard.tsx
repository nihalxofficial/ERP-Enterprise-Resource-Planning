"use client";

import type { ReactNode } from "react";
import { Card } from "@heroui/react";
import FormulaHint from "@/components/ui/FormulaHint";

interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
  iconClassName: string;
  formula?: string;
}

export default function StatCard({
  label,
  value,
  hint,
  icon,
  iconClassName,
  formula,
}: StatCardProps) {
  return (
    <Card className="soft-card gap-0 rounded-2xl border border-slate-200/70 bg-white/90 p-5">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ${iconClassName}`}
      >
        {icon}
      </div>
      <p className="mt-3.5 text-[22px] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 flex min-w-0 items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        <span className="truncate">{label}</span>
        {formula && <FormulaHint label={label} formula={formula} />}
      </p>
      <p className="mt-0.5 truncate text-[9px] text-slate-400">{hint}</p>
    </Card>
  );
}