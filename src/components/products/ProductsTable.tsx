"use client";

import { Button, Checkbox, Chip, Pagination, Table } from "@heroui/react";
import type { Selection } from "@heroui/react";
import {
  ArrowUpDown,
  Boxes,
  Eye,
  Pencil,
  PackageSearch,
  Trash2,
} from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { ProductListItem } from "@/types";

type ChipColor = "default" | "accent" | "success" | "warning" | "danger";

function statusColor(status: string): ChipColor {
  if (status === "publish") return "success";
  if (status === "pending") return "warning";
  if (status === "private") return "accent";
  return "default";
}

function stockColor(product: ProductListItem): ChipColor {
  if (product.stockStatus === "outofstock") return "danger";
  if (product.stockStatus === "onbackorder") return "warning";
  if (product.manageStock) {
    const quantity = product.stockQuantity ?? 0;
    const threshold = product.lowStockAmount ?? 2;
    if (quantity <= 0) return "danger";
    if (quantity <= threshold) return "warning";
  }
  return "success";
}

function stockLabel(product: ProductListItem): string {
  if (!product.manageStock) {
    return product.stockStatus === "outofstock"
      ? "Out of stock"
      : product.stockStatus === "onbackorder"
        ? "On backorder"
        : "In stock";
  }

  const quantity = product.stockQuantity ?? 0;
  if (quantity <= 0) return "Out of stock";
  return `${quantity} in stock`;
}

function pageItems(
  page: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: Array<number | "ellipsis"> = [1];
  if (page > 3) items.push("ellipsis");

  for (
    let number = Math.max(2, page - 1);
    number <= Math.min(totalPages - 1, page + 1);
    number += 1
  ) {
    items.push(number);
  }

  if (page < totalPages - 2) items.push("ellipsis");
  items.push(totalPages);
  return items;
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
}: ProductsTableProps) {
  const firstItem = totalResults === 0 ? 0 : (page - 1) * perPage + 1;
  const lastItem = Math.min(page * perPage, totalResults);

  const handleSelectionChange = (keys: Selection) => {
    if (keys === "all") {
      onSelectionChange(products.map((product) => product.id));
      return;
    }

    onSelectionChange(
      Array.from(keys)
        .map((key) => Number(key))
        .filter((id) => Number.isInteger(id) && id > 0),
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {products.length > 0 ? (
        <Table>
          <Table.ScrollContainer>
            <Table.Content
              aria-label="Products"
              className="min-w-[860px] rounded-none border-0 shadow-none"
              selectionMode="multiple"
              selectedKeys={new Set(selectedIds)}
              onSelectionChange={handleSelectionChange}
            >
              <Table.Header>
                <Table.Column className="w-10">
                  <Checkbox aria-label="Select all products on this page" slot="selection">
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                    </Checkbox.Content>
                  </Checkbox>
                </Table.Column>
                <Table.Column isRowHeader>Product</Table.Column>
                <Table.Column>Type</Table.Column>
                <Table.Column>Status</Table.Column>
                <Table.Column>Stock</Table.Column>
                <Table.Column className="text-right">Price</Table.Column>
                <Table.Column className="text-right">Variants</Table.Column>
                <Table.Column className="text-right">Actions</Table.Column>
              </Table.Header>
              <Table.Body>
                {products.map((product) => (
                  <Table.Row key={product.id} id={product.id}>
                    <Table.Cell>
                      <Checkbox
                        aria-label={`Select ${product.name}`}
                        slot="selection"
                        variant="secondary"
                      >
                        <Checkbox.Content>
                          <Checkbox.Control>
                            <Checkbox.Indicator />
                          </Checkbox.Control>
                        </Checkbox.Content>
                      </Checkbox>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          <Boxes className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block max-w-[260px] truncate text-xs font-semibold text-slate-800">
                            {product.name}
                          </span>
                          <span className="block max-w-[260px] truncate text-[10px] text-slate-400">
                            {product.sku || product.attributes[0] || "No SKU"}
                          </span>
                        </span>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        {product.type}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <Chip
                        color={statusColor(product.status)}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>{product.status}</Chip.Label>
                      </Chip>
                    </Table.Cell>
                    <Table.Cell>
                      <Chip
                        color={stockColor(product)}
                        size="sm"
                        variant="soft"
                      >
                        <Chip.Label>{stockLabel(product)}</Chip.Label>
                      </Chip>
                    </Table.Cell>
                    <Table.Cell className="text-right text-xs font-bold text-slate-900 tabular-nums">
                      {formatMoney(product.price, currencySymbol)}
                    </Table.Cell>
                    <Table.Cell className="text-right text-xs text-slate-600 tabular-nums">
                      {product.type === "variable" ? product.variationCount : "—"}
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          isIconOnly
                          size="sm"
                          variant="tertiary"
                          aria-label={`View ${product.name}`}
                          onPress={() => onView(product.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="tertiary"
                          aria-label={`Edit ${product.name}`}
                          onPress={() => onEdit(product.id)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="tertiary"
                          aria-label={`Adjust stock for ${product.name}`}
                          onPress={() => onStock(product.id)}
                        >
                          <ArrowUpDown className="h-4 w-4" />
                        </Button>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="danger-soft"
                          aria-label={`Delete ${product.name}`}
                          onPress={() => onDelete(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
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

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[11px] text-slate-500">
          {totalResults > 0
            ? `Showing ${firstItem}–${lastItem} of ${totalResults} products`
            : "No matching products"}
        </span>

        {totalPages > 1 && (
          <Pagination size="sm">
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  isDisabled={page <= 1 || loading}
                  onPress={() => onPageChange(page - 1)}
                >
                  <Pagination.PreviousIcon />
                  <span>Prev</span>
                </Pagination.Previous>
              </Pagination.Item>

              {pageItems(page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <Pagination.Item key={`ellipsis-${index}`}>
                    <Pagination.Ellipsis />
                  </Pagination.Item>
                ) : (
                  <Pagination.Item key={item}>
                    <Pagination.Link
                      isActive={item === page}
                      isDisabled={loading}
                      onPress={() => onPageChange(item)}
                    >
                      {item}
                    </Pagination.Link>
                  </Pagination.Item>
                ),
              )}

              <Pagination.Item>
                <Pagination.Next
                  isDisabled={page >= totalPages || loading}
                  onPress={() => onPageChange(page + 1)}
                >
                  <span>Next</span>
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
        )}
      </div>
    </div>
  );
}