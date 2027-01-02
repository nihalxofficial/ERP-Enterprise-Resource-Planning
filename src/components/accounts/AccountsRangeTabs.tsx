"use client";

import { useRouter } from "next/navigation";
import FilterSelect from "@/components/ui/FilterSelect";
import type { AccountsRangeKey } from "@/types";

const OPTIONS: Array<{ value: AccountsRangeKey; label: string }> = [
  { value: "today", label: "Today" },
  { value: "7days", label: "7 days" },
  { value: "30days", label: "30 days" },
  { value: "90days", label: "90 days" },
  { value: "6months", label: "6 months" },
  { value: "1year", label: "1 year" },
  { value: "all", label: "All" },
];

export default function AccountsRangeTabs({
  active,
  basePath,
}: {
  active: AccountsRangeKey;
  basePath: string;
}) {
  const router = useRouter();

  return (
    <FilterSelect
      hideLabel
      label="Date range"
      value={active}
      options={OPTIONS}
      className="w-40"
      onChange={(value) => router.push(`${basePath}?range=${value}`)}
    />
  );
}
