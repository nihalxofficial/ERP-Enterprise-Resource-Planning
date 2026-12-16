"use client";

import { Card, Chip } from "@heroui/react";
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  CheckCircle2,
  Layers,
  PackageCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import Button from "@/components/ui/Button";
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 py-2 last:border-0">
      <span className="text-[11px] text-slate-500">{label}</span>
      <span className="text-right text-xs font-semibold text-slate-800">
        {value || "—"}
      </span>
    </div>
  );
}

export default function ProductDetailView({
  initialData,
  currencySymbol,
}: {
  initialData: ProductDetail;
  currencySymbol: string;
}) {
  const product = initialData;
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

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" href="/products">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to inventory
        </Button>
        <span className="text-[11px] text-slate-500">
          Read-only view from WooCommerce
        </span>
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
          <h2 className="text-sm font-bold text-slate-900">Pricing & stock</h2>
          <div className="mt-2">
            <InfoRow
              label="Regular price"
              value={formatMoney(product.regularPrice, currencySymbol)}
            />
            <InfoRow
              label="Sale price"
              value={
                product.salePrice > 0
                  ? formatMoney(product.salePrice, currencySymbol)
                  : "—"
              }
            />
            <InfoRow
              label="Current price"
              value={formatMoney(product.price, currencySymbol)}
            />
            <InfoRow label="Stock status" value={product.stockStatus || "—"} />
            <InfoRow
              label="Manage stock"
              value={product.manageStock ? "Yes" : "No"}
            />
            <InfoRow
              label="Stock quantity"
              value={
                isVariable
                  ? hasStockData
                    ? calculatedStock.toLocaleString("en-US")
                    : "—"
                  : product.stockQuantity === null
                    ? "—"
                    : product.stockQuantity.toLocaleString("en-US")
              }
            />
            <InfoRow
              label="Low stock threshold"
              value={
                product.lowStockAmount === null
                  ? "—"
                  : `${product.lowStockAmount} units`
              }
            />
            <InfoRow
              label="Stock value"
              value={hasStockData ? formatMoney(stockValue, currencySymbol) : "—"}
            />
            <InfoRow label="Product type" value={product.type} />
            <InfoRow label="SKU" value={product.sku} />
            <InfoRow label="Created" value={formatDate(product.dateCreated)} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="text-sm font-bold text-slate-900">Attributes</h2>
          <div className="mt-3 space-y-1.5">
            {product.attributeOptions.length > 0 ? (
              product.attributeOptions.map((attribute) => (
                <p
                  key={attribute.name}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600"
                >
                  <span className="font-semibold text-slate-800">
                    {attribute.name}:
                  </span>{" "}
                  {attribute.options.join(", ")}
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
            <span className="text-[11px] text-slate-500">
              {product.variations.length} total
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  <th className="px-4 py-3 font-bold">Variation</th>
                  <th className="px-4 py-3 font-bold">SKU</th>
                  <th className="px-4 py-3 text-right font-bold">Regular</th>
                  <th className="px-4 py-3 text-right font-bold">Sale</th>
                  <th className="px-4 py-3 text-right font-bold">Price</th>
                  <th className="px-4 py-3 font-bold">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {product.variations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-slate-500"
                    >
                      No variations in WooCommerce.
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
                        {Number(variation.regular_price) > 0
                          ? formatMoney(Number(variation.regular_price), currencySymbol)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                        {Number(variation.sale_price) > 0
                          ? formatMoney(Number(variation.sale_price), currencySymbol)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                        {formatMoney(Number(variation.price) || 0, currencySymbol)}
                      </td>
                      <td className="px-4 py-3">
                        <Chip color={stock.color} size="sm" variant="soft">
                          <Chip.Label>{stock.label}</Chip.Label>
                        </Chip>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {product.shortDescription && (
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="text-sm font-bold text-slate-900">Short description</h2>
          <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed text-slate-600">
            {stripHtml(product.shortDescription)}
          </p>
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

      {product.images.length > 1 && (
        <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card">
          <h2 className="text-sm font-bold text-slate-900">
            Gallery ({product.images.length})
          </h2>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {product.images.map((src, index) => (
              <img
                key={`${src}-${index}`}
                src={src}
                alt={`${product.name} image ${index + 1}`}
                className="aspect-square w-full rounded-lg border border-slate-200 object-cover"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
