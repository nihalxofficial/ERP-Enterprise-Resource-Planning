"use client";

import { Info } from "lucide-react";

export default function FormulaHint({
  label,
  formula,
}: {
  label: string;
  formula: string;
}) {
  return (
    <span className="group relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`How ${label} is calculated`}
        className="cursor-help rounded-full p-0.5 text-slate-400 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
      >
        <Info className="h-3 w-3" />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-64 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-[11px] font-normal leading-5 text-slate-600 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        <span className="block font-semibold text-slate-900">{label}</span>
        <span className="mt-1 block">{formula}</span>
      </span>
    </span>
  );
}