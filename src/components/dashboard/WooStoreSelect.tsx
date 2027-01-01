"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [value, setValue] = useState(
    String(currentId ?? options[0]?.id ?? ""),
  );

  // Sync selector when store changes externally (e.g. notification auto-switch).
  useEffect(() => {
    const next = String(currentId ?? options[0]?.id ?? "");
    if (next) setValue(next);
  }, [currentId, options]);

  if (options.length === 0) return null;

  if (options.length === 1) {
    return (
      <span className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2 py-1.5 text-[11px] font-semibold text-slate-600 sm:px-2.5">
        <Store className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="max-w-[96px] truncate sm:max-w-[160px]">
          {options[0].name}
        </span>
      </span>
    );
  }

  const change = (next: string) => {
    setValue(next);
    startTransition(async () => {
      await setActiveWooStore(Number(next));
      // Clear stale pagination/detail parameters when switching stores.
      const params = new URLSearchParams(searchParams.toString());
      const hadStale = params.has("page") || params.has("payment");
      params.delete("page");
      params.delete("payment");
      if (hadStale) {
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname);
      }
      router.refresh();
    });
  };

  return (
    <div
      className={`flex min-w-0 items-center gap-1 sm:gap-1.5 ${
        pending ? "opacity-60" : ""
      }`}
    >
      <Store className="hidden h-3.5 w-3.5 shrink-0 text-slate-400 sm:block" />
      <FilterSelect
        label="Store"
        value={value}
        options={options.map((option) => ({
          value: String(option.id),
          label: option.name,
        }))}
        onChange={change}
        className="w-[96px] sm:w-[160px]"
        hideLabel
      />
    </div>
  );
}
