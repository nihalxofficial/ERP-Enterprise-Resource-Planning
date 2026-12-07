"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Chip, Input, Label, TextField } from "@heroui/react";
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  CheckCircle2,
  Layers,
  PackageCheck,
  Pencil,
  Plus,
  Trash2,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import ProductEditDialog from "@/components/products/ProductEditDialog";
import ProductVariationDialog from "@/components/products/ProductVariationDialog";
import {
  deleteProductVariation,
  loadProductDetail,
  updateProductStock,
  updateProductVariationStock,
} from "@/lib/action/products";
import { formatMoney, stripHtml } from "@/lib/format";
import type { ProductDetail, WooProductVariation } from "@/types";

function statusColor(status: string): "success" | "warning" | "accent" | "default" {
  if (status === "publish") return "success";
  if (status === "pending") return "warning";
  if (status === "private") return "accent";
  return "default";
}

function stockLabel(
  quantity: number | null,
  threshold = 2,
): {
  color: "success" | "warning" | "danger" | "default";
  label: string;
} {
  if (quantity === null) return { color: "default", label: "Not tracked" };
  if (quantity <= 0) return { color: "danger", label: "Out of stock" };
  if (quantity <= threshold) return { color: "warning", label: `${quantity} low` };
  return { color: "success", label: `${quantity} in stock` };
}

function variationLabel(variation: WooProductVariation): string {
  return variation.attributes
    .map((attribute) => `${attribute.name}: ${attribute.option}`)
    .join(" · ");
}

function ownVariationSku(
  variationSku?: string | null,
  parentSku?: string | null,
): string {
  const v = (variationSku ?? "").trim();
  const p = (parentSku ?? "").trim();
  if (!v) return "";
  if (p && v.toLowerCase() === p.toLowerCase()) return "";
  return v;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ProductDetailView({
  initialData,
  currencySymbol,
}: {
  initialData: ProductDetail;
  currencySymbol: string;
}) {
  const router = useRouter();
  const [product, setProduct] = useState(initialData);
  const [quantity, setQuantity] = useState("1");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [variationDialog, setVariationDialog] = useState<{
    variation: WooProductVariation | null;
  } | null>(null);
  const [variationToDelete, setVariationToDelete] =
    useState<WooProductVariation | null>(null);
  const [deletingVariation, setDeletingVariation] = useState(false);

const threshold = product.lowStockAmount ?? 2;
  const isVariable = product.type === "variable" && product.variations.length > 0;
  const trackedVariations = product.variations.filter(
    (variation) => variation.stock_quantity !== null,
  );
  const untrackedVariations = product.variations.length - trackedVariations.length;

  const calculatedStock = isVariable
    ? trackedVariations.reduce(
        (sum, variation) => sum + (variation.stock_quantity ?? 0),
        0,
      )
    : product.stockQuantity ?? 0;

  const stockValue = isVariable
    ? trackedVariations.reduce(
        (sum, variation) =>
          sum +
          (variation.stock_quantity ?? 0) *
            (Number(variation.price) || product.price),
        0,
      )
    : product.price * calculatedStock;

  const inStockVariations = trackedVariations.filter(
    (variation) => (variation.stock_quantity ?? 0) > 0,
  ).length;
  const lowStockVariations = trackedVariations.filter((variation) => {
    const quantity = variation.stock_quantity ?? 0;
    return quantity > 0 && quantity <= threshold;
  }).length;
  const outStockVariations = trackedVariations.filter(
    (variation) => (variation.stock_quantity ?? 0) <= 0,
  ).length;

  const variationPrices = product.variations
    .map((variation) => Number(variation.price) || 0)
    .filter((price) => price > 0);

  const hasStockData = isVariable
    ? trackedVariations.length > 0
    : product.manageStock || product.stockQuantity !== null;
  const parentStockDisabled = product.type === "variable";

  const minVariationPrice =
    variationPrices.length > 0 ? Math.min(...variationPrices) : 0;
  const maxVariationPrice =
    variationPrices.length > 0 ? Math.max(...variationPrices) : 0;
  const priceDisplay =
    isVariable && variationPrices.length > 0
      ? minVariationPrice === maxVariationPrice
        ? formatMoney(minVariationPrice, currencySymbol)
        : `${formatMoney(minVariationPrice, currencySymbol)} – ${formatMoney(maxVariationPrice, currencySymbol)}`
      : formatMoney(product.price || product.regularPrice, currencySymbol);

  const stats = [
    {
      label: "Price",
      value: priceDisplay,
      hint: isVariable && variationPrices.length > 0
        ? "Variation range"
        : product.salePrice > 0
          ? "On sale"
          : "Regular price",
      Icon: Wallet,
      className: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Total Stock",
      value: hasStockData ? calculatedStock.toLocaleString("en-US") : "—",
      hint: isVariable
        ? `${trackedVariations.length} tracked variations`
        : product.manageStock
          ? "Tracked quantity"
          : "Not tracked",
      Icon: PackageCheck,
      className: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Stock Value",
      value: hasStockData ? formatMoney(stockValue, currencySymbol) : "—",
      hint: isVariable ? "Variation stock × price" : "Price × stock",
      Icon: Layers,
      className: "bg-sky-50 text-sky-600",
    },
    {
      label: "Variations",
      value: isVariable ? product.variations.length : "—",
      hint:
        untrackedVariations > 0
          ? `${untrackedVariations} untracked`
          : "Total variations",
      Icon: Boxes,
      className: "bg-amber-50 text-amber-600",
    },
    {
      label: "In Stock",
      value: isVariable ? inStockVariations : "—",
      hint: "Variations with stock",
      Icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Low Stock",
      value: isVariable ? lowStockVariations : "—",
      hint: `≤ ${threshold} units`,
      Icon: AlertTriangle,
      className: "bg-amber-50 text-amber-600",
    },
    {
      label: "Out of Stock",
      value: isVariable ? outStockVariations : "—",
      hint: "Variations at zero",
      Icon: XCircle,
      className: "bg-rose-50 text-rose-600",
    },
  ];

  const refresh = async () => {
    try {
      setProduct(await loadProductDetail(product.id));
      router.refresh();
    } catch {
      // Keep the current view if refresh fails.
    }
  };

  const adjust = async (direction: "in" | "out", variationId?: number) => {
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setError("Quantity must be a whole number greater than zero.");
      return;
    }

    setSavingId(variationId ?? product.id);
    setError("");

    try {
      if (variationId) {
        await updateProductVariationStock(product.id, variationId, {
          direction,
          quantity: qty,
        });
      } else {
        await updateProductStock(product.id, { direction, quantity: qty });
      }

      await refresh();
      toast.success("Stock updated.");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Stock could not be updated.";
      setError(message);
      toast.error(message);
    } finally {
      setSavingId(null);
    }
  };

  const deleteVariation = async () => {
    if (!variationToDelete) return;

    setDeletingVariation(true);
    setError("");

    try {
      await deleteProductVariation(product.id, variationToDelete.id);
      setVariationToDelete(null);
      await refresh();
      toast.success("Variation deleted.");
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Variation could not be deleted.";
      setError(message);
      toast.error(message);
    } finally {
      setDeletingVariation(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" href="/products">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to inventory
        </Button>
        <Button variant="primary" size="md" onClick={() => setEditOpen(true)}>
          <Pencil className="h-3.5 w-3.5" />
          Edit product
        </Button>
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row">
          {product.image ? (
            <div
              className="h-28 w-28 shrink-0 rounded-xl border border-slate-200 bg-slate-100 bg-cover bg-center"
              style={{ backgroundImage: `url("${product.image}")` }}
              role="img"
              aria-label={product.name}
            />
          ) : (
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-400">
              <Boxes className="h-10 w-10" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {product.name}
              </h1>
              <Chip color={statusColor(product.status)} size="sm" variant="soft">
                <Chip.Label>{product.status}</Chip.Label>
              </Chip>
            </div>
            <p className="mt-1 text-[11px] capitalize text-slate-500">
              {product.type} product · {product.sku || "No SKU"} · Created{" "}
              {formatDate(product.dateCreated)}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {product.categories.length > 0 ? (
                product.categories.map((category) => (
                  <span
                    key={category}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                  >
                    {category}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-slate-400">Uncategorized</span>
              )}
            </div>
            {variationPrices.length > 0 && (
              <p className="mt-2 text-[11px] text-slate-500">
                Variation price range: {formatMoney(Math.min(...variationPrices), currencySymbol)}{" "}
                – {formatMoney(Math.max(...variationPrices), currencySymbol)}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, hint, Icon, className }) => (
          <Card
            key={label}
            className="soft-card gap-0 rounded-2xl border border-slate-200/70 bg-white/90 p-4"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${className}`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </div>
            <p className="mt-3.5 text-[22px] font-extrabold leading-none tracking-tight text-slate-900">
              {value}
            </p>
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              {label}
            </p>
            <p className="mt-0.5 truncate text-[9px] text-slate-400">{hint}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card lg:col-span-2">
          <h2 className="text-sm font-bold text-slate-900">Stock adjustment</h2>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <TextField name="quantity" type="number" value={quantity} onChange={setQuantity}>
              <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Quantity
              </Label>
              <Input className="w-28" min={1} />
            </TextField>
            <Button
              variant="secondary"
              onClick={() => adjust("in")}
              isPending={savingId === product.id}
              disabled={parentStockDisabled}
            >
              Stock in
            </Button>
            <Button
              variant="dangerSoft"
              onClick={() => adjust("out")}
              isPending={savingId === product.id}
              disabled={parentStockDisabled}
            >
              Stock out
            </Button>
          </div>
          {parentStockDisabled && (
            <p className="mt-2 text-[11px] text-slate-500">
              Parent stock is not managed. Adjust each variation below.
            </p>
          )}
          {!product.manageStock && product.type !== "variable" && (
            <p className="mt-2 text-[11px] text-slate-500">
              Stock tracking will be enabled on the first adjustment.
            </p>
          )}
          {error && (
            <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
              {error}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="text-sm font-bold text-slate-900">Attributes</h2>
          <div className="mt-3 space-y-1.5">
            {product.attributes.length > 0 ? (
              product.attributes.map((attribute) => (
                <p
                  key={attribute}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600"
                >
                  {attribute}
                </p>
              ))
            ) : (
              <p className="text-[11px] text-slate-400">No attributes</p>
            )}
          </div>
        </div>
      </div>

      {product.type === "variable" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">Variations</h2>
            <Button
              size="sm"
              variant="primary"
              onClick={() => setVariationDialog({ variation: null })}
            >
              <Plus className="h-3.5 w-3.5" />
              Add variation
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  <th className="px-4 py-3 font-bold">Variation</th>
                  <th className="px-4 py-3 font-bold">SKU</th>
                  <th className="px-4 py-3 text-right font-bold">Price</th>
                  <th className="px-4 py-3 font-bold">Stock</th>
                  <th className="px-4 py-3 text-right font-bold">Adjust</th>
                  <th className="px-4 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {product.variations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-slate-500"
                    >
                      No variations yet. Click <span className="font-semibold">Add variation</span> to create one.
                    </td>
                  </tr>
                ) : null}
                {product.variations.map((variation) => {
                  const stock = stockLabel(variation.stock_quantity ?? null, threshold);
                  return (
                    <tr key={variation.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <div className="flex flex-wrap items-center gap-2">
                          {variation.image?.src ? (
                            <img
                              src={variation.image.src}
                              alt={variationLabel(variation) || `Variation #${variation.id}`}
                              className="h-7 w-7 rounded border border-slate-200 object-cover"
                            />
                          ) : null}
                          <span>{variationLabel(variation) || `#${variation.id}`}</span>
                          {variation.status && variation.status !== "publish" && (
                            <Chip color={statusColor(variation.status)} size="sm" variant="soft">
                              <Chip.Label>{variation.status}</Chip.Label>
                            </Chip>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-500">
                        {ownVariationSku(variation.sku, product.sku) || "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                        {formatMoney(Number(variation.price) || 0, currencySymbol)}
                      </td>
                      <td className="px-4 py-3">
                        <Chip color={stock.color} size="sm" variant="soft">
                          <Chip.Label>{stock.label}</Chip.Label>
                        </Chip>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="secondary"
                            isPending={savingId === variation.id}
                            onClick={() => adjust("in", variation.id)}
                          >
                            In
                          </Button>
                          <Button
                            size="sm"
                            variant="dangerSoft"
                            isPending={savingId === variation.id}
                            disabled={(variation.stock_quantity ?? 0) <= 0}
                            onClick={() => adjust("out", variation.id)}
                          >
                            Out
                          </Button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            isIconOnly
                            variant="tertiary"
                            aria-label="Edit variation"
                            onClick={() =>
                              setVariationDialog({ variation })
                            }
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            isIconOnly
                            variant="dangerSoft"
                            aria-label="Delete variation"
                            onClick={() => setVariationToDelete(variation)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {product.description && (
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="text-sm font-bold text-slate-900">Description</h2>
          <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed text-slate-600">
            {stripHtml(product.description)}
          </p>
        </div>
      )}

      {variationDialog && (
        <ProductVariationDialog
          key={variationDialog.variation?.id ?? "new"}
          open
          product={product}
          variation={variationDialog.variation}
          defaultPrice={String(
            product.variations[0]?.regular_price ||
              product.variations[0]?.price ||
              (product.regularPrice > 0 ? product.regularPrice : "") ||
              (product.price > 0 ? product.price : "") ||
              "",
          )}
          defaultSalePrice={
            product.salePrice > 0 ? String(product.salePrice) : ""
          }
          onClose={() => setVariationDialog(null)}
          onSaved={() => {
            setVariationDialog(null);
            refresh();
          }}
        />
      )}

      <DeleteDialog
        open={variationToDelete !== null}
        title="Delete variation?"
        description="This permanently removes the variation from WooCommerce. Order history is not changed."
        confirmLabel="Delete variation"
        busy={deletingVariation}
        onClose={() => setVariationToDelete(null)}
        onConfirm={deleteVariation}
      />

      <ProductEditDialog
        key={
          editOpen
            ? `edit-${product.id}-${product.name}-${product.price}-${product.stockQuantity}`
            : "edit-closed"
        }
        open={editOpen}
        product={product}
        loading={false}
        onVariationsChanged={refresh}
        onClose={() => setEditOpen(false)}
        onSaved={() => {
          setEditOpen(false);
          refresh();
        }}
      />
    </div>
  );
}