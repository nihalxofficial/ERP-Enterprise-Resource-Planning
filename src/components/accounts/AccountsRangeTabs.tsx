import Link from "next/link";
import type { AccountsRangeKey } from "@/types";

const OPTIONS: Array<{ key: AccountsRangeKey; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7days", label: "7 days" },
  { key: "30days", label: "30 days" },
  { key: "90days", label: "90 days" },
  { key: "6months", label: "6 months" },
  { key: "1year", label: "1 year" },
  { key: "all", label: "All" },
];

export default function AccountsRangeTabs({
  active,
  basePath,
}: {
  active: AccountsRangeKey;
  basePath: string;
}) {
  return (
    <div className="soft-inset flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/70 bg-slate-50/80 p-1">
      {OPTIONS.map((option) => (
        <Link
          key={option.key}
          href={`${basePath}?range=${option.key}`}
          className={`rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
            active === option.key
              ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/70"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}