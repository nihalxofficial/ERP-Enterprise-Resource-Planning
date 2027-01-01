"use client";

import { Card, Chip } from "@heroui/react";
import { ArrowLeft, Boxes, Layers, PackageCheck, Wallet } from "lucide-react";
import Button from "@/components/ui/Button";
import ProductStockDialog from "./ProductStockDialog";
import { usePermissions } from "@/components/providers/PermissionsProvider";
import { formatMoney, stripHtml } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProductDetail, ProductSizeStock } from "@/types";

function statusColor(status: string): "success" | "warning" | "accent" | "default" {
  if (status === "publish") return "success";
  if (status === "pending") return "warning";
  if (status === "private") return "accent";
  return "default";
}

function sizeStatusClass(stock: number, threshold: number): string {
  if (stock <= 0) return "border-rose-200 bg-rose-50 text-rose-700";
  if (stock <= threshold) return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-emerald-200 bg-emerald-50 text-emerald-700";
}

function sizeStatusLabel(stock: number, threshold: number): string {
  if (stock <= 0) return "Out of stock";
  if (stock <= threshold) return "Low stock";
  return "In stock";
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
  const router = useRouter();
  const { can } = usePermissions();
  const [stockOpen, setStockOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeRows, setSizeRows] = useState<ProductSizeStock[]>(
    product.sizeStocks ?? [],
  );
  const sizedRows = sizeRows.filter((row) => row.size !== "");
  const isSized = sizedRows.length > 0;
  const visibleRows: ProductSizeStock[] = isSized
    ? sizedRows
    : sizeRows.length > 0
      ? sizeRows
      : [
          {
            size: "",
            stock: Math.max(0, Math.trunc(product.stockQuantity ?? 10)),
            cost: 0,
          },
        ];
  const stock = visibleRows.reduce((sum, row) => sum + Math.max(0, row.stock), 0);
  const threshold = product.lowStockAmount ?? 2;
  const isVariable = product.type === "variable" && product.variations.length > 0;
  const stockValue = product.price * stock;

  const variationPrices = product.variations
    .map((variation) => Number(variation.price) || 0)
    .filter((price) => price > 0);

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
      hint:
        isVariable && variationPrices.length > 0
          ? "Variation range"
          : product.salePrice > 0
            ? "On sale"
            : "Regular price",
      Icon: Wallet,
      className: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "ERP Stock",
      value: stock.toLocaleString("en-US"),
      hint: `Default 10 · low at ≤ ${threshold}`,
      Icon: PackageCheck,
      className: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Stock Value",
      value: formatMoney(stockValue, currencySymbol),
      hint: "ERP stock × price",
      Icon: Layers,
      className: "bg-sky-50 text-sky-600",
    },
    {
      label: "Sizes",
      value: isSized ? sizedRows.length : "Unsized",
      hint: isSized ? "Size rows tracked in ERP" : "Single stock pool",
      Icon: Boxes,
      className: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" href="/products">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to inventory
        </Button>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500">
            WooCommerce catalog · ERP stock
          </span>
          {can("adjustStock") && (
            <Button
              variant="successSoft"
              size="sm"
              onClick={() => {
                setSelectedSize("");
                setStockOpen(true);
              }}
            >
              <PackageCheck />
              Stock in / out
            </Button>
          )}
        </div>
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
            <InfoRow
              label="Stock status"
              value={stock > 0 ? "in stock" : "out of stock"}
            />
            <InfoRow label="Stock source" value="ERP (not WooCommerce)" />
            <InfoRow label="Stock quantity" value={stock.toLocaleString("en-US")} />
            <InfoRow
              label="Low stock threshold"
              value={`${threshold} units`}
            />
            <InfoRow
              label="Stock value"
              value={formatMoney(stockValue, currencySymbol)}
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

      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">
            Size-wise ERP Stock
          </h2>
          <span className="text-[11px] text-slate-500">
            {isSized
              ? `${sizedRows.length} size${sizedRows.length === 1 ? "" : "s"} · blank row excluded`
              : "Unsized · default 10"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                <th className="px-4 py-3 font-bold">Size</th>
                <th className="px-4 py-3 text-right font-bold">Stock</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Unit Cost</th>
                <th className="px-4 py-3 text-right font-bold">Stock Value</th>
                {can("adjustStock") && (
                  <th className="px-4 py-3 text-right font-bold">Action</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.map((row) => (
                <tr key={row.size || "__unsized"} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs font-semibold text-slate-800">
                    {row.size || "Default (Unsized)"}
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-bold text-slate-900 tabular-nums">
                    {row.stock.toLocaleString("en-US")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${sizeStatusClass(
                        row.stock,
                        threshold,
                      )}`}
                    >
                      {sizeStatusLabel(row.stock, threshold)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                    {row.cost > 0
                      ? formatMoney(row.cost, currencySymbol)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                    {formatMoney(row.stock * product.price, currencySymbol)}
                  </td>
                  {can("adjustStock") && (
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="successSoft"
                        onClick={() => {
                          setSelectedSize(row.size);
                          setStockOpen(true);
                        }}
                      >
                        Adjust
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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

      <ProductStockDialog
        productId={stockOpen ? product.id : null}
        productName={product.name}
        currentStock={
          selectedSize
            ? (sizedRows.find(
                (row) => row.size.toLowerCase() === selectedSize.toLowerCase(),
              )?.stock ?? stock)
            : stock
        }
        initialSize={selectedSize}
        sizes={sizedRows.map((row) => row.size)}
        onClose={() => setStockOpen(false)}
        onSaved={(nextStock, savedSize) => {
          const normalized = savedSize.trim();
          setSizeRows((prev) => {
            const exists = prev.some(
              (row) => row.size.toLowerCase() === normalized.toLowerCase(),
            );
            const updated = exists
              ? prev.map((row) =>
                  row.size.toLowerCase() === normalized.toLowerCase()
                    ? { ...row, stock: nextStock }
                    : row,
                )
              : [
                  ...prev,
                  {
                    size: normalized,
                    stock: nextStock,
                    cost: prev[0]?.cost ?? 0,
                  },
                ];
            const filtered = normalized
              ? updated.filter((row) => row.size !== "")
              : updated;
            return [...filtered].sort((a, b) => a.size.localeCompare(b.size));
          });
          router.refresh();
        }}
      />
    </div>
  );
}
