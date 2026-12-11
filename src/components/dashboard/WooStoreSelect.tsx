"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";
import FilterSelect from "@/components/ui/FilterSelect";
import { setActiveWooStore } from "@/lib/action/stores";
import type { WooStoreOption } from "@/lib/api/stores";

export default function WooStoreSelect({
  options,
  currentId,
}: {
  options: WooStoreOption[];
  currentId: number | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useState(
    String(currentId ?? options[0]?.id ?? ""),
  );

  if (options.length === 0) return null;

  if (options.length === 1) {
    return (
      <span className="hidden items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 sm:flex">
        <Store className="h-3.5 w-3.5 text-slate-400" />
        {options[0].name}
      </span>
    );
  }

  const change = (next: string) => {
    setValue(next);
    startTransition(async () => {
      await setActiveWooStore(Number(next));
      router.refresh();
    });
  };

  return (
    <div
      className={`hidden items-center gap-1.5 sm:flex ${
        pending ? "opacity-60" : ""
      }`}
    >
      <Store className="h-3.5 w-3.5 text-slate-400" />
      <FilterSelect
        label="Store"
        value={value}
        options={options.map((option) => ({
          value: String(option.id),
          label: option.name,
        }))}
        onChange={change}
        className="w-[160px]"
        hideLabel
      />
    </div>
  );
}
