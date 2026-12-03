"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchField } from "@heroui/react";
import { Plus, RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";
import DbNotice from "@/components/ui/DbNotice";
import FilterSelect from "@/components/ui/FilterSelect";
import DeleteDialog from "@/components/ui/DeleteDialog";
import ProductStats from "./ProductStats";
import ProductsTable from "./ProductsTable";
import ProductEditDialog from "./ProductEditDialog";
import ProductStockDialog from "./ProductStockDialog";
import {
  PRODUCT_SORT_OPTIONS,
  PRODUCT_STATUS_OPTIONS,
  PRODUCT_STOCK_OPTIONS,
  PRODUCT_TYPE_OPTIONS,
} from "@/lib/product-options";
import type {
  ProductDetail,
  ProductListFilters,
  ProductSortKey,
  ProductStockFilter,
  ProductTypeFilter,
  ProductsPageData,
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
}: {
  initialData: ProductsPageData;
}) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState(initialData.filters);
  const [search, setSearch] = useState(initialData.filters.q);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] = useState("publish");
  const [bulkStatusLoading, setBulkStatusLoading] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<ProductDetail | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const [stockOpen, setStockOpen] = useState(false);
  const [stockIds, setStockIds] = useState<number[]>([]);

  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (next: ProductListFilters) => {
    setLoading(true);
    setError("");
    setSelectedIds([]);

    try {
      const response = await fetch(`/api/products?${buildQuery(next)}`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as ProductsPageData & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Products could not be loaded.");
      }

      setData(payload);
      setFilters(payload.filters);
      setSearch(payload.filters.q);
      window.history.replaceState(
        null,
        "",
        `/products${buildQuery(payload.filters) ? `?${buildQuery(payload.filters)}` : ""}`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Products could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (id: number): Promise<ProductDetail> => {
    const response = await fetch(`/api/products/${id}`, { cache: "no-store" });
    const payload = (await response.json()) as ProductDetail & {
      error?: string;
    };

    if (!response.ok) {
      throw new Error(payload.error ?? "Product could not be loaded.");
    }

    return payload;
  };

  const openEdit = async (id: number) => {
    setEditOpen(true);
    setEditLoading(true);
    setEditProduct(null);

    try {
      setEditProduct(await fetchDetail(id));
    } catch (requestError) {
      setEditOpen(false);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Product could not be loaded.",
      );
    } finally {
      setEditLoading(false);
    }
  };

  const openStock = (ids: number[]) => {
    setStockIds(ids);
    setStockOpen(true);
  };

  const applyBulkStatus = async () => {
    if (selectedIds.length === 0) return;

    setBulkStatusLoading(true);
    setError("");

    try {
      const response = await fetch("/api/products/bulk-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, status: bulkStatus }),
      });
      const payload = (await response.json()) as {
        error?: string;
        failed?: Array<{ id: number; error: string }>;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Products could not be updated.");
      }

      if ((payload.failed?.length ?? 0) > 0) {
        setError(
          `${payload.failed?.length} product(s) could not be updated.`,
        );
      }

      setSelectedIds([]);
      await load(filters);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Products could not be updated.",
      );
    } finally {
      setBulkStatusLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget === null) return;

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/products/${deleteTarget}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Product could not be deleted.");
      }

      setDeleteTarget(null);
      await load(filters);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Product could not be deleted.",
      );
    } finally {
      setDeleting(false);
    }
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
            disabled={loading}
            onClick={() => load(filters)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {loading ? "Loading" : "Refresh"}
          </Button>
          <Button
            variant="primary"
            onClick={() => router.push("/products/add")}
          >
            <Plus className="h-3.5 w-3.5" />
            Add product
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[11px] text-rose-700">
          {error}
        </div>
      )}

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

      <DbNotice message="Stock movement history & automatic low-stock alert logs require a database. Return barcode-scan stock restoration is available on Courier → Barcode Scan." />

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

        {selectedIds.length > 0 && (
          <div className="flex flex-col gap-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] font-semibold text-indigo-700">
              {selectedIds.length} product
              {selectedIds.length > 1 ? "s" : ""} selected
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <FilterSelect
                label="Bulk status"
                className="w-full sm:w-[150px]"
                value={bulkStatus}
                options={PRODUCT_STATUS_OPTIONS}
                onChange={setBulkStatus}
              />
              <Button
                variant="primary"
                onClick={applyBulkStatus}
                isPending={bulkStatusLoading}
              >
                Update status
              </Button>
              <Button
                variant="secondary"
                onClick={() => openStock(selectedIds)}
              >
                Adjust stock
              </Button>
              <Button variant="tertiary" onClick={() => setSelectedIds([])}>
                Clear
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full lg:max-w-xs">
            <SearchField
              name="search"
              value={search}
              onChange={setSearch}
              onSubmit={(value) =>
                load({ ...filters, q: value.trim(), page: 1 })
              }
              aria-label="Search products"
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Search product or SKU…" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <FilterSelect
              label="Stock"
              className="w-full sm:w-[150px]"
              value={filters.stock}
              options={PRODUCT_STOCK_OPTIONS}
              onChange={(value) =>
                load({ ...filters, stock: value as ProductStockFilter, page: 1 })
              }
            />

            <FilterSelect
              label="Type"
              className="w-full sm:w-[140px]"
              value={filters.type}
              options={PRODUCT_TYPE_OPTIONS}
              onChange={(value) =>
                load({ ...filters, type: value as ProductTypeFilter, page: 1 })
              }
            />

            <FilterSelect
              label="Sort"
              className="w-full sm:w-[180px]"
              value={filters.sort}
              options={PRODUCT_SORT_OPTIONS}
              onChange={(value) =>
                load({ ...filters, sort: value as ProductSortKey, page: 1 })
              }
            />
          </div>
        </div>

        <ProductsTable
          products={data.products}
          currencySymbol={data.currencySymbol}
          loading={loading}
          page={data.page}
          perPage={data.perPage}
          totalPages={data.totalPages}
          totalResults={data.totalResults}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          onPageChange={(page) => {
            if (page >= 1) load({ ...filters, page });
          }}
          onView={(id) => router.push(`/products/${id}`)}
          onEdit={openEdit}
          onStock={(id) => {
            const product = data.products.find((item) => item.id === id);
            if (product?.type === "variable") {
              router.push(`/products/${id}`);
              return;
            }
            openStock([id]);
          }}
          onDelete={setDeleteTarget}
        />
      </section>

      <ProductEditDialog
        key={editProduct?.id ?? "edit-empty"}
        open={editOpen}
        product={editProduct}
        loading={editLoading}
        onVariationsChanged={() => {
          if (editProduct) {
            fetchDetail(editProduct.id)
              .then(setEditProduct)
              .catch(() => undefined);
          }
          load(filters);
        }}
        onClose={() => {
          setEditOpen(false);
          setEditProduct(null);
        }}
        onSaved={() => {
          setEditOpen(false);
          setEditProduct(null);
          load(filters);
        }}
      />

      <ProductStockDialog
        key={stockOpen ? stockIds.join(",") : "stock-closed"}
        open={stockOpen}
        ids={stockIds}
        onClose={() => {
          setStockOpen(false);
          setStockIds([]);
        }}
        onApplied={() => load(filters)}
      />

      <DeleteDialog
        open={deleteTarget !== null}
        title={`Delete product #${deleteTarget}?`}
        description="This removes the product from WooCommerce permanently. This action cannot be undone."
        confirmLabel="Delete product"
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}