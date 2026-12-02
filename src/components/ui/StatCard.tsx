"use client";

import type { ReactNode } from "react";
import { Card } from "@heroui/react";

interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
  iconClassName: string;
}

export default function StatCard({
  label,
  value,
  hint,
  icon,
  iconClassName,
}: StatCardProps) {
  return (
    <Card className="gap-0 rounded-xl border border-slate-200 p-4 shadow-sm">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconClassName}`}
      >
        {icon}
      </div>
      <p className="mt-3.5 text-[22px] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 truncate text-[9px] text-slate-400">{hint}</p>
    </Card>
  );
}