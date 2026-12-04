"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  Checkbox,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
} from "@heroui/react";
import { ArrowLeft, Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import ImageUploadField from "@/components/ui/ImageUploadField";
import ProductCategoryPicker from "@/components/products/ProductCategoryPicker";
import { PRODUCT_STATUS_OPTIONS } from "@/lib/product-options";
import type { WooProductAttribute, WooProductCategory } from "@/types";

const TYPE_OPTIONS = [
  { value: "simple", label: "Simple product" },
  { value: "variable", label: "Variable product (size / color)" },
];

function parseOptions(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

export default function ProductCreateForm({
  categories,
}: {
  categories?: WooProductCategory[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    sku: "",
    type: "simple",
    status: "publish",
    regularPrice: "",
    salePrice: "",
    cost: "",
    manageStock: true,
    stockQuantity: "0",
    lowStockAmount: "2",
    description: "",
    imageUrl: "",
    categoryIds: [] as number[],
    sizes: "",
    colors: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setField = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const sizes = useMemo(() => parseOptions(form.sizes), [form.sizes]);
  const colors = useMemo(() => parseOptions(form.colors), [form.colors]);

  const combinations = useMemo(() => {
    if (form.type !== "variable") return [];
    const sizeList = sizes.length > 0 ? sizes : [""];
    const colorList = colors.length > 0 ? colors : [""];

    return sizeList.flatMap((size) =>
      colorList.map((color) => ({ size, color })),
    );
  }, [form.type, sizes, colors]);

  const submit = async () => {
    setSaving(true);
    setError("");

    try {
      if (form.type === "variable" && (sizes.length === 0 && colors.length === 0)) {
        throw new Error("Add at least one size or color option.");
      }

      if (form.type === "variable" && combinations.length > 100) {
        throw new Error("Keep variations at 100 or fewer.");
      }

      const attributes: WooProductAttribute[] = [];
      if (form.type === "variable") {
        if (sizes.length > 0) {
          attributes.push({
            name: "Size",
            options: sizes,
            position: 0,
            visible: true,
            variation: true,
          });
        }
        if (colors.length > 0) {
          attributes.push({
            name: "Color",
            options: colors,
            position: 1,
            visible: true,
            variation: true,
          });
        }
      }

      const variants =
        form.type === "variable"
          ? combinations.map((combination) => ({
              attributes: [
                ...(combination.size
                  ? [{ name: "Size", option: combination.size }]
                  : []),
                ...(combination.color
                  ? [{ name: "Color", option: combination.color }]
                  : []),
              ],
              stockQuantity: Number(form.stockQuantity) || 0,
            }))
          : undefined;

      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          sku: form.sku,
          type: form.type,
          status: form.status,
          regularPrice: form.regularPrice,
          salePrice: form.salePrice,
          manageStock: form.manageStock,
          stockQuantity: Number(form.stockQuantity) || 0,
          lowStockAmount: Number(form.lowStockAmount) || 0,
          description: form.description,
          imageUrl: form.imageUrl,
          categoryIds: form.categoryIds,
          ...(form.type === "variable" ? { attributes, variants } : {}),
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        product?: { id: number };
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Product could not be created.");
      }

      if (payload.product?.id) {
        await fetch(`/api/products/${payload.product.id}/cost`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cost: Number(form.cost) || 0 }),
        });
      }

      router.push("/products");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Product could not be created.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/products")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to inventory
        </Button>
        <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">
          Add product
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Creates a live WooCommerce product. Variable products create size/color
          variations.
        </p>
      </div>

      <Card className="soft-card gap-0 rounded-2xl border border-slate-200/70 bg-white/90 p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextField
              isRequired
              name="name"
              value={form.name}
              onChange={(value) => setField("name", value)}
            >
              <Label>Product name</Label>
              <Input placeholder="e.g. Cotton Panjabi" />
            </TextField>
          </div>

          <TextField
            name="sku"
            value={form.sku}
            onChange={(value) => setField("sku", value)}
          >
            <Label>SKU</Label>
            <Input placeholder="Optional" />
          </TextField>

          <Select
            fullWidth
            aria-label="Product type"
            placeholder="Product type"
            value={form.type}
            onChange={(value) => setField("type", String(value ?? "simple"))}
          >
            <Label>Type</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {TYPE_OPTIONS.map((option) => (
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
            fullWidth
            aria-label="Product status"
            placeholder="Status"
            value={form.status}
            onChange={(value) => setField("status", String(value ?? "publish"))}
          >
            <Label>Status</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {PRODUCT_STATUS_OPTIONS.map((option) => (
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

          <ProductCategoryPicker
            selectedIds={form.categoryIds}
            onChange={(ids) => setField("categoryIds", ids)}
            initialCategories={categories}
          />

          <div className="sm:col-span-2">
            <ImageUploadField
              value={form.imageUrl}
              onChange={(value) => setField("imageUrl", value)}
            />
          </div>

          <div className="sm:col-span-2">
            <TextField
              name="cost"
              type="number"
              value={form.cost}
              onChange={(value) => setField("cost", value)}
            >
              <Label>Cost price (ERP)</Label>
              <Input min={0} step="0.01" placeholder="Used when Woo has no cost" />
            </TextField>
          </div>

          <TextField
            isRequired
            name="regularPrice"
            type="number"
            value={form.regularPrice}
            onChange={(value) => setField("regularPrice", value)}
          >
            <Label>Regular price</Label>
            <Input min={0} step="0.01" />
          </TextField>

          <TextField
            name="salePrice"
            type="number"
            value={form.salePrice}
            onChange={(value) => setField("salePrice", value)}
          >
            <Label>Sale price</Label>
            <Input min={0} step="0.01" />
          </TextField>

          {form.type === "variable" && (
            <>
              <TextField
                name="sizes"
                value={form.sizes}
                onChange={(value) => setField("sizes", value)}
              >
                <Label>Sizes (comma separated)</Label>
                <Input placeholder="S, M, L, XL" />
              </TextField>

              <TextField
                name="colors"
                value={form.colors}
                onChange={(value) => setField("colors", value)}
              >
                <Label>Colors (comma separated)</Label>
                <Input placeholder="Black, White" />
              </TextField>

              <div className="sm:col-span-2">
                <p className="text-[11px] text-slate-500">
                  {combinations.length} variation
                  {combinations.length === 1 ? "" : "s"} will be created.
                  {combinations.length > 0 &&
                    ` ${combinations
                      .slice(0, 4)
                      .map(
                        (combination) =>
                          `${combination.size || "Any"} / ${
                            combination.color || "Any"
                          }`,
                      )
                      .join(", ")}${combinations.length > 4 ? "…" : ""}`}
                </p>
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <Checkbox
              aria-label="Manage stock"
              name="manageStock"
              isSelected={form.manageStock}
              onChange={(isSelected) => setField("manageStock", isSelected)}
            >
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                Manage stock
              </Checkbox.Content>
            </Checkbox>
          </div>

          {form.manageStock && (
            <>
              <TextField
                name="stockQuantity"
                type="number"
                value={form.stockQuantity}
                onChange={(value) => setField("stockQuantity", value)}
              >
                <Label>
                  {form.type === "variable"
                    ? "Initial stock per variation"
                    : "Stock quantity"}
                </Label>
                <Input min={0} />
              </TextField>

              <TextField
                name="lowStockAmount"
                type="number"
                value={form.lowStockAmount}
                onChange={(value) => setField("lowStockAmount", value)}
              >
                <Label>Low stock threshold</Label>
                <Input min={0} />
              </TextField>
            </>
          )}

          <div className="sm:col-span-2">
            <TextField
              name="description"
              value={form.description}
              onChange={(value) => setField("description", value)}
            >
              <Label>Description</Label>
              <TextArea rows={3} />
            </TextField>
          </div>
        </div>

        {error && (
          <Card className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
            {error}
          </Card>
        )}

        <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="tertiary" onClick={() => router.push("/products")}>
            Cancel
          </Button>
          <Button
            variant="primary"
            isPending={saving}
            onClick={submit}
            disabled={!form.name.trim() || !form.regularPrice.trim()}
          >
            <Plus className="h-3.5 w-3.5" />
            {saving ? "Creating…" : "Create product"}
          </Button>
        </div>
      </Card>
    </div>
  );
}