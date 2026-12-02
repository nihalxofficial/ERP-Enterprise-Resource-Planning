"use client";

import { useState } from "react";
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
  { value: "cancelled", label: "With cancellations" },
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
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState(initialData.filters);
  const [search, setSearch] = useState(initialData.filters.q);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async (next: CustomerListFilters) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/customers?${buildQuery(next)}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as CustomersPageData & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Customers could not be loaded.");
      }

      setData(payload);
      setFilters(payload.filters);
      setSearch(payload.filters.q);
      const query = buildQuery(payload.filters);
      window.history.replaceState(
        null,
        "",
        `/customers${query ? `?${query}` : ""}`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Customers could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Customers
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            WooCommerce customer directory · {data.totalResults} in this view
          </p>
        </div>

        <Button
          variant="secondary"
          disabled={loading}
          onClick={() => load(filters)}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {data.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {data.warnings.join(" ")}
        </div>
      )}

      <CustomerStats stats={data.stats} />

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
              onSubmit={(value) => load({ ...filters, q: value.trim(), page: 1 })}
              onClear={() => load({ ...filters, q: "", page: 1 })}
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
                load({ ...filters, filter: value as CustomerFilterKey, page: 1 })
              }
            />

            <FilterSelect
              hideLabel
              label="Sort"
              value={filters.sort}
              options={SORT_OPTIONS}
              onChange={(value) =>
                load({ ...filters, sort: value as CustomerSortKey, page: 1 })
              }
            />
          </div>
        </div>

        <CustomersTable
          customers={data.customers}
          currencySymbol={data.currencySymbol}
          loading={loading}
          page={data.page}
          perPage={data.perPage}
          totalPages={data.totalPages}
          totalResults={data.totalResults}
          onPageChange={(page) => load({ ...filters, page })}
          onView={(id) => router.push(`/customers/${encodeURIComponent(id)}`)}
        />
      </section>
    </div>
  );
}
