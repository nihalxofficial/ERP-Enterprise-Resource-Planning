"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchField } from "@heroui/react";
import {
  Download,
  PackageMinus,
  PackagePlus,
  RefreshCw,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import ProductStats from "./ProductStats";
import ProductInventoryDialog from "./ProductInventoryDialog";
import BulkStockDialog from "./BulkStockDialog";
import ProductsTable from "./ProductsTable";
import SizeReviewPanel from "./SizeReviewPanel";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import { getErrorMessage } from "@/lib/core/errors";
import { exportProductsCsv } from "@/lib/action/exports";
import { downloadCsv } from "@/lib/download-csv";
import {
  PRODUCT_SORT_OPTIONS,
  PRODUCT_STOCK_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
} from "@/lib/product-options";
import type {
  ProductListFilters,
  ProductSizeStock,
  ProductSortKey,
  ProductStockFilter,
  ProductTypeFilter,
  ProductsPageData,
  SizeReviewItem,
} from "@/types";

function buildQuery(filters: ProductListFilters): string {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.page > 1) params.set("page", String(filters.page));
  if (filters.stock !== "all") params.set("stock", filters.stock);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.sort !== "date-desc") params.set("sort", filters.sort);

  return params.toString();
}

export default function ProductsView({
  initialData,
  sizeReviewItems = [],
}: {
  initialData: ProductsPageData;
  sizeReviewItems?: SizeReviewItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { can } = usePermissions();
  const data = initialData;
  const filters = initialData.filters;
  const [search, setSearch] = useState(initialData.filters.q);
  const [exporting, setExporting] = useState(false);
  const canStock = can("adjustStock");
  const canCost = can("manageProduct");
  const [inventoryProduct, setInventoryProduct] = useState<{
    id: number;
    name: string;
    stock: number;
    cost: number;
    rows: ProductSizeStock[];
  } | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDirection, setBulkDirection] = useState<"in" | "out" | null>(null);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const csv = await exportProductsCsv({ ...data.filters, page: 1 });
      downloadCsv(
        `products-${new Date().toISOString().slice(0, 10)}.csv`,
        csv,
      );
      toast.success("Filtered products exported.");
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Export failed."));
    } finally {
      setExporting(false);
    }
  };

  const navigate = (next: ProductListFilters) => {
    const query = buildQuery(next);
    setSelectedIds([]);
    startTransition(() => {
      router.push(`/products${query ? `?${query}` : ""}`);
    });
  };

  const refreshList = () => {
    setSelectedIds([]);
    startTransition(() => router.refresh());
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Inventory
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Live WooCommerce catalog · {data.totalResults} in this view
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <Button
            variant="secondary"
            disabled={isPending}
            onClick={refreshList}
          >
            <RefreshCw className={isPending ? "animate-spin" : undefined} />
            {isPending ? "Refreshing…" : "Refresh"}
          </Button>
          <Button
            variant="info"
            disabled={exporting}
            onClick={exportCsv}
          >
            <Download />
            {exporting ? "Exporting…" : "Export CSV"}
          </Button>
        </div>
      </div>

      {data.warnings.length > 0 && (
        <details className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <summary className="cursor-pointer list-none text-[11px] font-semibold text-amber-800">
            Some product data could not be loaded ({data.warnings.length})
          </summary>
          <ul className="mt-2 space-y-1 border-t border-amber-200 pt-2 text-[11px] text-amber-700">
            {data.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </details>
      )}

      <ProductStats stats={data.stats} />

      <SizeReviewPanel items={sizeReviewItems} canResolve={canStock} />

      <section className="space-y-3" aria-labelledby="all-products-heading">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-indigo-500" />
          <h2
            id="all-products-heading"
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500"
          >
            All Products
          </h2>
        </div>

        {canStock && selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-2.5">
            <p className="text-[11px] font-semibold text-indigo-700">
              {selectedIds.length} product{selectedIds.length === 1 ? "" : "s"}{" "}
              selected
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="successSoft"
                onClick={() => setBulkDirection("in")}
              >
                <PackagePlus />
                Bulk stock in
              </Button>
              <Button
                size="sm"
                variant="warningSoft"
                onClick={() => setBulkDirection("out")}
              >
                <PackageMinus />
                Bulk stock out
              </Button>
              <Button
                size="sm"
                variant="tertiary"
                onClick={() => setSelectedIds([])}
              >
                <X />
                Clear
              </Button>
            </div>
          </div>
        )}

        <ProductsTable
          products={data.products}
          currencySymbol={data.currencySymbol}
          loading={isPending}
          page={data.page}
          perPage={data.perPage}
          totalPages={data.totalPages}
          totalResults={data.totalResults}
          onPageChange={(page) => {
            if (page >= 1) navigate({ ...filters, page });
          }}
          onView={(id) => router.push(`/products/${id}`)}
          canStock={canStock}
          canCost={canCost}
          onEditInventory={(product) => {
            const rows = product.sizeStocks ?? [];
            setInventoryProduct({
              id: product.id,
              name: product.name,
              stock: product.stockQuantity ?? 10,
              cost: rows.find((row) => row.cost > 0)?.cost ?? rows[0]?.cost ?? 0,
              rows,
            });
          }}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          canSelect={canStock}
          toolbar={
            <>
              <SearchField
                name="search"
                value={search}
                onChange={setSearch}
                onSubmit={(value) =>
                  navigate({ ...filters, q: value.trim(), page: 1 })
                }
                onClear={() => navigate({ ...filters, q: "", page: 1 })}
                aria-label="Search products"
                className="w-full lg:max-w-xs"
              >
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder="Search product or SKU…" />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>

              <div className="flex flex-wrap items-center gap-2">
                <FilterSelect
                  hideLabel
                  label="Stock"
                  className="w-full sm:w-[150px]"
                  value={filters.stock}
                  options={PRODUCT_STOCK_OPTIONS}
                  onChange={(value) =>
                    navigate({
                      ...filters,
                      stock: value as ProductStockFilter,
                      page: 1,
                    })
                  }
                />

                <FilterSelect
                  hideLabel
                  label="Type"
                  className="w-full sm:w-[140px]"
                  value={filters.type}
                  options={PRODUCT_TYPE_OPTIONS}
                  onChange={(value) =>
                    navigate({
                      ...filters,
                      type: value as ProductTypeFilter,
                      page: 1,
                    })
                  }
                />

                <FilterSelect
                  hideLabel
                  label="Sort products"
                  className="w-full sm:w-[180px]"
                  value={filters.sort}
                  options={PRODUCT_SORT_OPTIONS}
                  onChange={(value) =>
                    navigate({
                      ...filters,
                      sort: value as ProductSortKey,
                      page: 1,
                    })
                  }
                />
              </div>
            </>
          }
        />
      </section>

      <BulkStockDialog
        open={bulkDirection !== null}
        direction={bulkDirection ?? "in"}
        ids={selectedIds}
        onClose={() => setBulkDirection(null)}
        onSaved={() => {
          setSelectedIds([]);
          startTransition(() => router.refresh());
        }}
      />

      {inventoryProduct && (
        <ProductInventoryDialog
          key={inventoryProduct.id}
          productId={inventoryProduct.id}
          productName={inventoryProduct.name}
          currentStock={inventoryProduct.stock}
          initialRows={inventoryProduct.rows}
          initialCost={inventoryProduct.cost}
          currencySymbol={data.currencySymbol}
          canEditStock={canStock}
          canEditCost={canCost}
          onClose={() => setInventoryProduct(null)}
          onSaved={() => startTransition(() => router.refresh())}
        />
      )}
    </div>
  );
}
