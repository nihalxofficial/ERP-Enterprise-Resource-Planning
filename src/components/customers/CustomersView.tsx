"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchField } from "@heroui/react";
import { RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import CustomerStats from "./CustomerStats";
import CustomersTable from "./CustomersTable";
import type {
  CustomerFilterKey,
  CustomerListFilters,
  CustomerSortKey,
  CustomersPageData,
} from "@/types";

const FILTER_OPTIONS = [
  { value: "all", label: "All customers" },
  { value: "repeat", label: "Repeat buyers" },
  { value: "cancelled", label: "Cancellations" },
  { value: "single", label: "Single order" },
];

const SORT_OPTIONS = [
  { value: "recent", label: "Most recent" },
  { value: "orders-desc", label: "Most orders" },
  { value: "spent-desc", label: "Highest spent" },
  { value: "cancelled-desc", label: "Most cancelled" },
];

function buildQuery(filters: CustomerListFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.page > 1) params.set("page", String(filters.page));
  if (filters.filter !== "all") params.set("filter", filters.filter);
  if (filters.sort !== "recent") params.set("sort", filters.sort);
  return params.toString();
}

export default function CustomersView({
  initialData,
}: {
  initialData: CustomersPageData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(initialData.filters.q);
  const filters = initialData.filters;

  const navigate = (next: CustomerListFilters) => {
    const query = buildQuery(next);
    startTransition(() => {
      router.push(`/customers${query ? `?${query}` : ""}`);
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Customers
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            WooCommerce customer directory · {initialData.totalResults} in this view
          </p>
        </div>

        <Button
          variant="secondary"
          disabled={isPending}
          onClick={() => startTransition(() => router.refresh())}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {initialData.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {initialData.warnings.join(" ")}
        </div>
      )}

      <CustomerStats stats={initialData.stats} />

      <section className="space-y-3" aria-labelledby="all-customers-heading">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2
            id="all-customers-heading"
            className="text-sm font-bold text-slate-900"
          >
            All Customers
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <SearchField
              aria-label="Search customers"
              className="w-64"
              value={search}
              onChange={setSearch}
              onSubmit={(value) => navigate({ ...filters, q: value.trim(), page: 1 })}
              onClear={() => navigate({ ...filters, q: "", page: 1 })}
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Name, phone, email, city…" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>

            <FilterSelect
              hideLabel
              label="Filter customers"
              value={filters.filter}
              options={FILTER_OPTIONS}
              onChange={(value) =>
                navigate({ ...filters, filter: value as CustomerFilterKey, page: 1 })
              }
            />

            <FilterSelect
              hideLabel
              label="Sort"
              value={filters.sort}
              options={SORT_OPTIONS}
              onChange={(value) =>
                navigate({ ...filters, sort: value as CustomerSortKey, page: 1 })
              }
            />
          </div>
        </div>

        <CustomersTable
          customers={initialData.customers}
          currencySymbol={initialData.currencySymbol}
          loading={isPending}
          page={initialData.page}
          perPage={initialData.perPage}
          totalPages={initialData.totalPages}
          totalResults={initialData.totalResults}
          onPageChange={(page) => navigate({ ...filters, page })}
          onView={(id) => router.push(`/customers/${encodeURIComponent(id)}`)}
        />
      </section>
    </div>
  );
}
