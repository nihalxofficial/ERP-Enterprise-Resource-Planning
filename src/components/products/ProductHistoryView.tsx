"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchField } from "@heroui/react";
import { Download, History } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { exportProductHistoryCsv } from "@/lib/action/exports";
import { downloadCsv } from "@/lib/download-csv";
import { getErrorMessage } from "@/lib/core/errors";
import FilterSelect from "@/components/ui/FilterSelect";
import TablePagination from "@/components/ui/TablePagination";
import type { OperationsPageData, StockMovement } from "@/types";

const TYPE_OPTIONS = [
  { value: "all", label: "All movements" },
  { value: "in", label: "Stock in" },
  { value: "out", label: "Stock out" },
  { value: "adjust", label: "Adjustment" },
  { value: "return_restock", label: "Return restock" },
  { value: "price", label: "Price change" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "product-asc", label: "Product A–Z" },
  { value: "qty-desc", label: "Highest quantity" },
];

function buildQuery(filters: {
  q: string;
  type: string;
  sort: string;
  page: number;
}) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export default function ProductHistoryView({
  initialData,
}: {
  initialData: OperationsPageData<StockMovement>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [exporting, setExporting] = useState(false);
  const [search, setSearch] = useState(String(initialData.filters.q ?? ""));
  const filters = {
    q: String(initialData.filters.q ?? ""),
    type: String(initialData.filters.type ?? "all"),
    sort: String(initialData.filters.sort ?? "newest"),
    page: initialData.page,
  };

  const navigate = (next: typeof filters) => {
    const query = buildQuery(next);
    startTransition(() => router.push(`/products/history${query ? `?${query}` : ""}`));
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      downloadCsv(
        `product-history-${new Date().toISOString().slice(0, 10)}.csv`,
        await exportProductHistoryCsv(filters),
      );
      toast.success("Filtered history exported.");
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Export failed."));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600" />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Product history
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Who changed a product, when, and what changed from what.
          </p>
        </div>
        <Button
          variant="secondary"
          disabled={exporting}
          onClick={exportCsv}
        >
          <Download className="h-3.5 w-3.5" />
          {exporting ? "Exporting…" : "Export CSV"}
        </Button>
      </div>

      <div className="soft-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <SearchField
            aria-label="Search stock movements"
            className="w-64"
            value={search}
            onChange={setSearch}
            onSubmit={(value) =>
              navigate({ ...filters, q: value.trim(), page: 1 })
            }
            onClear={() => navigate({ ...filters, q: "", page: 1 })}
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Product or note…" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <FilterSelect
            hideLabel
            label="Movement type"
            className="ml-auto"
            value={filters.type}
            options={TYPE_OPTIONS}
            onChange={(value) =>
              navigate({ ...filters, type: value, page: 1 })
            }
          />
          <FilterSelect
            hideLabel
            label="Sort"
            value={filters.sort}
            options={SORT_OPTIONS}
            onChange={(value) =>
              navigate({ ...filters, sort: value, page: 1 })
            }
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[12px]">
            <thead className="bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">When</th>
                <th className="px-4 py-3 font-bold">Product</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 text-right font-bold">Change</th>
                <th className="px-4 py-3 text-right font-bold">Before</th>
                <th className="px-4 py-3 text-right font-bold">After</th>
                <th className="px-4 py-3 font-bold">By / note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialData.items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">
                      {item.productName || `Product #${item.productId}`}
                    </p>
                    {item.variationId && (
                      <p className="text-[10px] text-slate-400">
                        Variation #{item.variationId}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                      {item.type.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                    {item.type === "price" ? "Price" : item.quantity}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500 tabular-nums">
                    {item.type === "price"
                      ? (item.beforePrice ?? "—")
                      : (item.beforeQty ?? "—")}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800 tabular-nums">
                    {item.type === "price"
                      ? (item.afterPrice ?? "—")
                      : (item.afterQty ?? "—")}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {item.actorName || "System"}
                    {item.note ? ` · ${item.note}` : ""}
                  </td>
                </tr>
              ))}
              {initialData.items.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No product history yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          page={initialData.page}
          totalPages={initialData.totalPages}
          totalResults={initialData.totalResults}
          perPage={initialData.perPage}
          loading={isPending}
          itemLabel="movements"
          onPageChange={(page) => navigate({ ...filters, page })}
        />
      </div>
    </div>
  );
}
