"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  Button,
  Label,
  ListBox,
  SearchField,
  Select,
} from "@heroui/react";
import { Plus, RefreshCw } from "lucide-react";
import ProductStats from "./ProductStats";
import ProductsTable from "./ProductsTable";
import ProductDetailDialog from "./ProductDetailDialog";
import ProductEditDialog from "./ProductEditDialog";
import ProductStockDialog from "./ProductStockDialog";
import {
  PRODUCT_SORT_OPTIONS,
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

  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState<ProductDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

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

  const openDetail = async (id: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetail(null);

    try {
      setDetail(await fetchDetail(id));
    } catch (requestError) {
      setDetailOpen(false);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Product could not be loaded.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const refreshDetail = async (id: number) => {
    try {
      setDetail(await fetchDetail(id));
    } catch {
      // Keep the last detail view if the refresh fails.
    }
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

      if (detail?.id === deleteTarget) {
        setDetailOpen(false);
        setDetail(null);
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
            Products
          </h1>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Live WooCommerce catalog · {data.totalResults} in this view
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <Button
            variant="secondary"
            isDisabled={loading}
            onPress={() => load(filters)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {loading ? "Loading" : "Refresh"}
          </Button>
          <Button
            variant="primary"
            onPress={() => router.push("/products/add")}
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
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                onPress={() => openStock(selectedIds)}
              >
                Adjust stock
              </Button>
              <Button variant="tertiary" onPress={() => setSelectedIds([])}>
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
            <Select
              className="w-full sm:w-[150px]"
              aria-label="Filter by stock"
              placeholder="Stock"
              value={filters.stock}
              onChange={(value) =>
                load({
                  ...filters,
                  stock: (value as ProductStockFilter) ?? "all",
                  page: 1,
                })
              }
            >
              <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Stock
              </Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {PRODUCT_STOCK_OPTIONS.map((option) => (
                    <ListBox.Item
                      key={option.value}
                      id={option.value}
                      textValue={option.label}
                    >
                      {option.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <Select
              className="w-full sm:w-[140px]"
              aria-label="Filter by type"
              placeholder="Type"
              value={filters.type}
              onChange={(value) =>
                load({
                  ...filters,
                  type: (value as ProductTypeFilter) ?? "all",
                  page: 1,
                })
              }
            >
              <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Type
              </Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {PRODUCT_TYPE_OPTIONS.map((option) => (
                    <ListBox.Item
                      key={option.value}
                      id={option.value}
                      textValue={option.label}
                    >
                      {option.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <Select
              className="w-full sm:w-[180px]"
              aria-label="Sort products"
              placeholder="Sort"
              value={filters.sort}
              onChange={(value) =>
                load({
                  ...filters,
                  sort: (value as ProductSortKey) ?? "date-desc",
                  page: 1,
                })
              }
            >
              <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Sort
              </Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {PRODUCT_SORT_OPTIONS.map((option) => (
                    <ListBox.Item
                      key={option.value}
                      id={option.value}
                      textValue={option.label}
                    >
                      {option.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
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
          onView={openDetail}
          onEdit={openEdit}
          onStock={(id) => openStock([id])}
          onDelete={setDeleteTarget}
        />
      </section>

      <ProductDetailDialog
        key={detail?.id ?? "detail-empty"}
        open={detailOpen}
        product={detail}
        loading={detailLoading}
        currencySymbol={data.currencySymbol}
        onClose={() => {
          setDetailOpen(false);
          setDetail(null);
        }}
        onReload={refreshDetail}
      />

      <ProductEditDialog
        key={editProduct?.id ?? "edit-empty"}
        open={editOpen}
        product={editProduct}
        loading={editLoading}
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

      <AlertDialog.Backdrop
        isOpen={deleteTarget !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDeleteTarget(null);
        }}
      >
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-[420px]">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>
                Delete product #{deleteTarget}?
              </AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p className="text-sm leading-relaxed text-slate-600">
                This removes the product from WooCommerce permanently. This
                action cannot be undone.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button variant="tertiary" onPress={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                isPending={deleting}
                onPress={confirmDelete}
              >
                Delete product
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </div>
  );
}