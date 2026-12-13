"use client";

import { Checkbox } from "@heroui/react";
import {
  ArrowUpDown,
  Boxes,
  Eye,
  Pencil,
  PackageSearch,
  Trash2,
} from "lucide-react";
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

function stockClass(product: ProductListItem): string {
  if (product.type === "variable" && !product.manageStock) {
    return "border-sky-200 bg-sky-50 text-sky-700";
  }
  if (product.stockStatus === "outofstock") return "border-rose-200 bg-rose-50 text-rose-700";
  if (product.stockStatus === "onbackorder") return "border-amber-200 bg-amber-50 text-amber-700";
  if (product.manageStock) {
    const quantity = product.stockQuantity ?? 0;
    const threshold = product.lowStockAmount ?? 2;
    if (quantity <= 0) return "border-rose-200 bg-rose-50 text-rose-700";
    if (quantity <= threshold) return "border-amber-200 bg-amber-50 text-amber-700";
  }
  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

function stockLabel(product: ProductListItem): string {
  if (product.type === "variable" && !product.manageStock) {
    return `${product.variationCount} variants`;
  }

  if (!product.manageStock) {
    return product.stockStatus === "outofstock"
      ? "Out of stock"
      : product.stockStatus === "onbackorder"
        ? "On backorder"
        : "In stock";
  }

  const quantity = product.stockQuantity ?? 0;
  return quantity <= 0 ? "Out of stock" : `${quantity} in stock`;
}

interface ProductsTableProps {
  products: ProductListItem[];
  currencySymbol: string;
  loading: boolean;
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
  onPageChange: (page: number) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onStock: (id: number) => void;
  onDelete: (id: number) => void;
  canEdit?: boolean;
}

export default function ProductsTable({
  products,
  currencySymbol,
  loading,
  page,
  perPage,
  totalPages,
  totalResults,
  selectedIds,
  onSelectionChange,
  onPageChange,
  onView,
  onEdit,
  onStock,
  onDelete,
  canEdit = true,
}: ProductsTableProps) {
  const allSelected =
    products.length > 0 &&
    products.every((product) => selectedIds.includes(product.id));

  const toggleOne = (id: number, checked: boolean) => {
    onSelectionChange(
      checked ? [...selectedIds, id] : selectedIds.filter((item) => item !== id),
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
      {products.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th className="w-10 px-4 py-3">
                  <Checkbox
                    aria-label="Select all products on this page"
                    isSelected={allSelected}
                    onChange={(isSelected) =>
                      onSelectionChange(
                        isSelected
                          ? products.map((product) => product.id)
                          : [],
                      )
                    }
                  >
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                    </Checkbox.Content>
                  </Checkbox>
                </th>
                <th className="px-4 py-3 font-bold">Product</th>
                <th className="px-4 py-3 font-bold">Type</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Stock</th>
                <th className="px-4 py-3 text-right font-bold">Price</th>
                <th className="px-4 py-3 text-right font-bold">Variants</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Checkbox
                      aria-label={`Select ${product.name}`}
                      isSelected={selectedIds.includes(product.id)}
                      onChange={(isSelected) => toggleOne(product.id, isSelected)}
                    >
                      <Checkbox.Content>
                        <Checkbox.Control>
                          <Checkbox.Indicator />
                        </Checkbox.Control>
                      </Checkbox.Content>
                    </Checkbox>
                  </td>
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
                  <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums">
                    {product.type === "variable" ? product.variationCount : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button isIconOnly variant="tertiary" aria-label={`View ${product.name}`} onClick={() => onView(product.id)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {canEdit && (
                        <Button isIconOnly variant="tertiary" aria-label={`Edit ${product.name}`} onClick={() => onEdit(product.id)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {canEdit && (
                        <Button isIconOnly variant="tertiary" aria-label={`Adjust stock for ${product.name}`} onClick={() => onStock(product.id)}>
                          <ArrowUpDown className="h-4 w-4" />
                        </Button>
                      )}
                      {canEdit && (
                        <Button isIconOnly variant="dangerSoft" aria-label={`Delete ${product.name}`} onClick={() => onDelete(product.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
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