"use client";

import { Card } from "@heroui/react";
import { AlertTriangle, Boxes, CheckCircle2, Package } from "lucide-react";
import type { ProductStats as ProductStatsData } from "@/types";

export default function ProductStats({
  stats,
}: {
  stats: ProductStatsData;
}) {
  const cards = [
    {
      label: "Total Products",
      value: stats.total,
      hint: "Woo catalog",
      Icon: Package,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "In Stock",
      value: stats.inStock,
      hint: "Available now",
      Icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock,
      hint: "Needs restock",
      Icon: AlertTriangle,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Variable Products",
      value: stats.variable,
      hint: "Size / color variants",
      Icon: Boxes,
      iconClass: "bg-sky-50 text-sky-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, hint, Icon, iconClass }) => (
        <Card
          key={label}
          className="gap-0 rounded-xl border border-slate-200 p-4 shadow-sm"
        >
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconClass}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
          <p className="mt-3.5 text-[22px] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums">
            {value.toLocaleString("en-US")}
          </p>
          <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-0.5 truncate text-[9px] text-slate-400">{hint}</p>
        </Card>
      ))}
    </div>
  );
}