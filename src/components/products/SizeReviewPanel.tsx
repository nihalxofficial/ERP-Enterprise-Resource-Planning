"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Label, TextField } from "@heroui/react";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import FilterSelect from "@/components/ui/FilterSelect";
import { resolveSizeReviewLine } from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";
import type { SizeReviewItem } from "@/types";

function SizeReviewRow({
  item,
  canResolve,
}: {
  item: SizeReviewItem;
  canResolve: boolean;
}) {
  const router = useRouter();
  const [size, setSize] = useState(item.availableSizes[0] ?? "");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const value = size.trim();
    if (!value) {
      toast.error("Choose a size for this order line.");
      return;
    }
    setSaving(true);
    try {
      await resolveSizeReviewLine(item.id, value);
      toast.success(
        `Order #${item.orderNumber} · ${item.productName} → ${value}`,
      );
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Size could not be saved."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-amber-200/80 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={`/orders/${item.orderId}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline"
          >
            #{item.orderNumber}
            <ExternalLink className="h-3 w-3" />
          </Link>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
            {item.orderStatus || "unknown status"}
          </span>
        </div>
        <p className="mt-1 truncate text-xs font-semibold text-slate-800">
          {item.productName}
        </p>
        <p className="mt-0.5 text-[10px] text-slate-500">
          Qty {item.quantity} · line {item.lineItemId}
        </p>
      </div>

      {canResolve ? (
        <div className="flex shrink-0 items-center gap-2">
          {item.availableSizes.length > 0 ? (
            <FilterSelect
              hideLabel
              label={`Size for order ${item.orderNumber}`}
              value={size}
              options={item.availableSizes.map((option) => ({
                value: option,
                label: option,
              }))}
              className="w-24"
              onChange={setSize}
            />
          ) : (
            <TextField
              name={`review-size-${item.id}`}
              value={size}
              onChange={setSize}
              className="w-32"
            >
              <Label className="sr-only">
                Size for order {item.orderNumber}
              </Label>
              <Input placeholder="e.g. XL" />
            </TextField>
          )}
          <Button
            variant="successSoft"
            size="sm"
            isPending={saving}
            onClick={submit}
          >
            Set size
          </Button>
        </div>
      ) : (
        <span className="text-[10px] font-medium text-amber-700">
          Stock permission required
        </span>
      )}
    </div>
  );
}

export default function SizeReviewPanel({
  items,
  canResolve,
}: {
  items: SizeReviewItem[];
  canResolve: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <section
      className="soft-card rounded-2xl border border-amber-200 bg-amber-50/40 p-4"
      aria-labelledby="size-review-heading"
    >
      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-white text-amber-600">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="size-review-heading"
              className="text-sm font-bold text-slate-900"
            >
              Needs review — size missing
            </h2>
            <span className="rounded-full border border-amber-200 bg-white px-2 py-0.5 text-[10px] font-bold text-amber-700">
              {items.length}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
            These order lines had no usable size, so stock was not changed.
            Pick the correct size to apply the stock deduction.
          </p>
        </div>
      </div>

      <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-0.5">
        {items.map((item) => (
          <SizeReviewRow
            key={item.id}
            item={item}
            canResolve={canResolve}
          />
        ))}
      </div>
    </section>
  );
}
