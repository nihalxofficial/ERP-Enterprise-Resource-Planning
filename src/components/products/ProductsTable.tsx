"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@heroui/react";
import { Boxes, Eye, PackagePen, PackageSearch } from "lucide-react";
import Button from "@/components/ui/Button";
import TablePagination from "@/components/ui/TablePagination";
import { formatMoney } from "@/lib/format";
import type { ProductListItem } from "@/types";

function statusClass(status: string): string {
  if (status === "publish") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "pending") return "border-amber-200 bg-amber-50 text-amber-700";
  if (status === "private") return "border-sky-200 bg-sky-50 text-sky-700";
  return "border-slate-200 bg-slate-50 text-slate-600";
}

function sizePillClass(quantity: number, threshold: number): string {
  if (quantity <= 0) return "border-rose-200 bg-rose-50 text-rose-700";
  if (quantity <= threshold) return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

function stockClass(product: ProductListItem): string {
  const threshold = product.lowStockAmount ?? 2;
  if (product.isSized && product.sizeStocks && product.sizeStocks.length > 0) {
    if (product.sizeStocks.some((row) => row.stock <= 0)) {
      return "border-rose-200 bg-rose-50 text-rose-700";
    }
    if (product.sizeStocks.some((row) => row.stock <= threshold)) {
      return "border-amber-200 bg-amber-50 text-amber-700";
    }
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  const quantity = product.stockQuantity ?? 0;
  if (quantity <= 0) return "border-rose-200 bg-rose-50 text-rose-700";
  if (quantity <= threshold) return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

function stockLabel(product: ProductListItem): string {
  const quantity = product.stockQuantity ?? 0;
  if (quantity < 0) return `Negative stock (${quantity.toLocaleString("en-US")})`;
  return quantity === 0 ? "Out of stock" : `${quantity} in stock`;
}

interface ProductsTableProps {
  products: ProductListItem[];
  currencySymbol: string;
  loading: boolean;
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  onPageChange: (page: number) => void;
  onView: (id: number) => void;
  onEditInventory: (product: ProductListItem) => void;
  canStock: boolean;
  canCost: boolean;
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
  canSelect: boolean;
  toolbar?: ReactNode;
}

export default function ProductsTable({
  products,
  currencySymbol,
  loading,
  page,
  perPage,
  totalPages,
  totalResults,
  onPageChange,
  onView,
  onEditInventory,
  canStock,
  canCost,
  selectedIds,
  onSelectionChange,
  canSelect,
  toolbar,
}: ProductsTableProps) {
  const pageIds = products.map((product) => product.id);
  const selectedOnPage = pageIds.filter((id) => selectedIds.includes(id));
  const allSelected =
    pageIds.length > 0 && selectedOnPage.length === pageIds.length;
  const someSelected =
    selectedOnPage.length > 0 && selectedOnPage.length < pageIds.length;

  const toggleOne = (id: number, checked: boolean) => {
    onSelectionChange(
      checked
        ? Array.from(new Set([...selectedIds, id]))
        : selectedIds.filter((item) => item !== id),
    );
  };

  const togglePage = (checked: boolean) => {
    onSelectionChange(checked ? pageIds : []);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      {toolbar && (
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          {toolbar}
        </div>
      )}
      {products.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                {canSelect && (
                  <th className="w-10 px-4 py-3">
                    <Checkbox
                      aria-label="Select all products on this page"
                      isSelected={allSelected}
                      isIndeterminate={someSelected}
                      onChange={(isSelected) => togglePage(isSelected)}
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                  </th>
                )}
                <th className="px-4 py-3 font-bold">Product</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Stock</th>
                <th className="px-4 py-3 text-right font-bold">Price</th>
                <th className="px-4 py-3 font-bold">Sizes</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50">
                  {canSelect && (
                    <td className="px-4 py-3">
                      <Checkbox
                        aria-label={`Select ${product.name}`}
                        isSelected={selectedIds.includes(product.id)}
                        onChange={(isSelected) =>
                          toggleOne(product.id, isSelected)
                        }
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      {product.image ? (
                        <span
                          className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-slate-100 bg-cover bg-center"
                          style={{
                            backgroundImage: `url("${product.image}")`,
                          }}
                          role="img"
                          aria-label={product.name}
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          <Boxes className="h-4 w-4" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block max-w-[260px] truncate text-xs font-semibold text-slate-800">
                          {product.name}
                        </span>
                        <span className="block max-w-[260px] truncate text-[10px] text-slate-400">
                          {product.sku || product.attributes[0] || "No SKU"}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {product.type}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${statusClass(product.status)}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${stockClass(product)}`}>
                      {stockLabel(product)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-bold text-slate-900 tabular-nums">
                    {formatMoney(product.price, currencySymbol)}
                  </td>
                  <td className="px-4 py-3">
                    {product.isSized && product.sizeStocks && product.sizeStocks.length > 0 ? (
                      <div className="flex max-w-[220px] flex-wrap gap-1">
                        {product.sizeStocks.map((row) => {
                          const isLegacyUnsized =
                            product.isSized && row.size === "";
                          return (
                            <span
                              key={row.size || "__unsized"}
                              title={
                                isLegacyUnsized
                                  ? "Legacy unsized stock — split it across sizes in Stock & cost"
                                  : undefined
                              }
                              className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                                isLegacyUnsized
                                  ? "border-rose-200 bg-rose-50 text-rose-700"
                                  : sizePillClass(
                                      row.stock,
                                      product.lowStockAmount ?? 2,
                                    )
                              }`}
                            >
                              {row.size || "Unsized"}: {row.stock}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {(canStock || canCost) && (
                        <Button
                          isIconOnly
                          variant="successSoft"
                          aria-label={`Edit stock and cost for ${product.name}`}
                          title="Edit stock & cost"
                          onClick={() => onEditInventory(product)}
                        >
                          <PackagePen />
                        </Button>
                      )}
                      <Button
                        isIconOnly
                        variant="tertiary"
                        aria-label={`View ${product.name}`}
                        title="View product"
                        onClick={() => onView(product.id)}
                      >
                        <Eye />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-6 py-12 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
            <PackageSearch className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-600">
            {loading ? "Loading products…" : "No products in this view"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try another stock filter or clear the search.
          </p>
        </div>
      )}

      <TablePagination
        page={page}
        totalPages={totalPages}
        totalResults={totalResults}
        perPage={perPage}
        loading={loading}
        itemLabel="products"
        onPageChange={onPageChange}
      />
    </div>
  );
}
