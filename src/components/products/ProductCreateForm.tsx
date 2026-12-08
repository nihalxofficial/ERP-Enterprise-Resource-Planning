"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  Checkbox,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextArea,
  TextField,
} from "@heroui/react";
import { ArrowLeft, ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ImageUploadField from "@/components/ui/ImageUploadField";
import ProductCategoryPicker from "@/components/products/ProductCategoryPicker";
import { createProductSafe, saveProductCost } from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";
import { PRODUCT_STATUS_OPTIONS } from "@/lib/product-options";
import type {
  ProductDetail,
  WooProductAttribute,
  WooProductCategory,
  WooProductVariationAttribute,
} from "@/types";

const TYPE_OPTIONS = [
  { value: "simple", label: "Simple product" },
  { value: "variable", label: "Variable product (attributes & variations)" },
];

interface AttributeDraft {
  id: string;
  name: string;
  optionsText: string;
}

interface VariantOverride {
  sku?: string;
  regularPrice?: string;
  salePrice?: string;
  stockQuantity?: string;
  imageUrl?: string;
  imageId?: number | null;
}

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

function variationKey(attributes: WooProductVariationAttribute[]): string {
  return attributes.map((attr) => `${attr.name}:${attr.option}`).join("|");
}

function buildAttributeCombinations(
  attributeDrafts: AttributeDraft[],
): WooProductVariationAttribute[][] {
  const active = attributeDrafts
    .map((attr) => ({
      name: attr.name.trim(),
      options: parseOptions(attr.optionsText),
    }))
    .filter((attr) => attr.name.length > 0 && attr.options.length > 0);

  if (active.length === 0) return [];

  return active.reduce<WooProductVariationAttribute[][]>(
    (acc, attr) =>
      acc.flatMap((combo) =>
        attr.options.map((option) => [...combo, { name: attr.name, option }]),
      ),
    [[]],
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
    imageId: null as number | null,
    categoryIds: [] as number[],
  });
  const [attributeDrafts, setAttributeDrafts] = useState<AttributeDraft[]>([
    { id: "attr-size", name: "Size", optionsText: "" },
    { id: "attr-color", name: "Color", optionsText: "" },
  ]);
  const [variantOverrides, setVariantOverrides] = useState<
    Record<string, VariantOverride>
  >({});
  const [imageModal, setImageModal] = useState<{
    key: string;
    label: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isVariable = form.type === "variable";

  const setField = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const combinations = useMemo(() => {
    if (!isVariable) return [];
    return buildAttributeCombinations(attributeDrafts);
  }, [isVariable, attributeDrafts]);

  const setOverride = (
    key: string,
    field: keyof VariantOverride,
    value: string,
  ) => {
    setVariantOverrides((current) => ({
      ...current,
      [key]: { ...current[key], [field]: value },
    }));
  };

  const submit = async () => {
    setSaving(true);
    setError("");

    try {
      const reg = Number(form.regularPrice);
      const sale = form.salePrice.trim() !== "" ? Number(form.salePrice) : null;

      if (!form.name.trim()) {
        throw new Error("Product name is required.");
      }

      if (!form.regularPrice.trim() || !Number.isFinite(reg) || reg < 0) {
        throw new Error(
          isVariable
            ? "Enter a valid default regular price for variations."
            : "Enter a valid regular price.",
        );
      }

      if (sale !== null && (!Number.isFinite(sale) || sale < 0 || sale >= reg)) {
        throw new Error(
          "Sale price must be zero or more and less than regular price.",
        );
      }

      const activeAttributes = attributeDrafts
        .map((attr, index) => ({
          name: attr.name.trim(),
          options: parseOptions(attr.optionsText),
          position: index,
          visible: true,
          variation: true,
        }))
        .filter((attr) => attr.name.length > 0 && attr.options.length > 0);

      if (isVariable && activeAttributes.length === 0) {
        throw new Error(
          "Add at least one attribute name and comma-separated option.",
        );
      }

      if (isVariable && combinations.length > 100) {
        throw new Error("Keep variations at 100 or fewer.");
      }

      const attributes: WooProductAttribute[] = activeAttributes;

      const variants = isVariable
        ? combinations.map((combination) => {
            const key = variationKey(combination);
            const override = variantOverrides[key] ?? {};
            const vRegStr = (override.regularPrice ?? form.regularPrice).trim();
            const vSaleStr = (override.salePrice ?? form.salePrice).trim();
            const vReg = Number(vRegStr);
            const vSale = vSaleStr !== "" ? Number(vSaleStr) : null;

            if (!vRegStr || !Number.isFinite(vReg) || vReg < 0) {
              throw new Error(
                `Invalid regular price for variation "${combination.map((c) => c.option).join(" / ")}".`,
              );
            }
            if (vSale !== null && (!Number.isFinite(vSale) || vSale < 0 || vSale >= vReg)) {
              throw new Error(
                `Sale price must be less than regular price for "${combination.map((c) => c.option).join(" / ")}".`,
              );
            }

            return {
              attributes: combination,
              sku: override.sku?.trim() || undefined,
              regularPrice: vRegStr,
              salePrice: vSaleStr,
              manageStock: form.manageStock,
              stockQuantity:
                Number(override.stockQuantity ?? form.stockQuantity) || 0,
              lowStockAmount: Number(form.lowStockAmount) || 0,
              imageUrl: override.imageUrl?.trim() || undefined,
              imageId: override.imageId ?? undefined,
            };
          })
        : undefined;

      if (variants) {
        const seenSkus = new Set<string>();
        const parentSku = form.sku.trim().toLowerCase();
        if (parentSku) seenSkus.add(parentSku);
        for (const variant of variants) {
          const vSku = variant.sku?.trim().toLowerCase();
          if (!vSku) continue;
          if (seenSkus.has(vSku)) {
            throw new Error(
              `Duplicate SKU "${variant.sku}". Each variation SKU must be unique and different from the parent SKU.`,
            );
          }
          seenSkus.add(vSku);
        }
      }

      const result = await createProductSafe({
        name: form.name,
        sku: form.sku,
        type: form.type as "simple" | "variable",
        status: form.status as ProductDetail["status"],
        ...(!isVariable
          ? {
              regularPrice: form.regularPrice.trim(),
              salePrice: form.salePrice.trim(),
              manageStock: form.manageStock,
              stockQuantity: Number(form.stockQuantity) || 0,
              lowStockAmount: Number(form.lowStockAmount) || 0,
            }
          : {
              manageStock: false,
            }),
        description: form.description,
        imageUrl: form.imageUrl,
        imageId: form.imageId ?? undefined,
        categoryIds: form.categoryIds,
        ...(isVariable ? { attributes, variants } : {}),
      });

      if (!result.ok) {
        throw new Error(result.error);
      }

      const payload = result.data;

      if (payload.product?.id) {
        await saveProductCost(payload.product.id, Number(form.cost) || 0);
      }

      if (payload.warnings?.length) {
        toast.warning(
          `Product created, but ${payload.warnings.length} variation(s) had warnings: ${payload.warnings[0]}`,
        );
      } else {
        toast.success(
          isVariable
            ? `Variable product created with ${payload.variationsCreated} variation(s).`
            : "Product created.",
        );
      }

      router.push(
        payload.product?.id ? `/products/${payload.product.id}` : "/products",
      );
      router.refresh();
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Product could not be created.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Button variant="ghost" size="sm" href="/products">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to inventory
        </Button>
        <h1 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900">
          Add product
        </h1>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {isVariable
            ? "Creates a WooCommerce variable product with attributes and per-variation pricing, stock, SKU, and images."
            : "Creates a live WooCommerce simple product."}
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
            <Label>{isVariable ? "Parent SKU (optional)" : "SKU"}</Label>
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
              onUploaded={(id) => setField("imageId", id)}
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
            <Label>
              {isVariable ? "Default variation regular price" : "Regular price"}
            </Label>
            <Input min={0} step="0.01" />
          </TextField>

          <TextField
            name="salePrice"
            type="number"
            value={form.salePrice}
            onChange={(value) => setField("salePrice", value)}
          >
            <Label>
              {isVariable ? "Default variation sale price" : "Sale price"}
            </Label>
            <Input min={0} step="0.01" />
          </TextField>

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
                {isVariable
                  ? "Manage stock per variation"
                  : "Manage stock"}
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
                  {isVariable
                    ? "Default stock per variation"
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

          {isVariable && (
            <div className="sm:col-span-2 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Attributes & Variations
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Define product attributes (e.g. Size, Color, Weight). WooCommerce creates one variation per combination.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setAttributeDrafts((current) => [
                      ...current,
                      {
                        id: `attr-${Date.now()}`,
                        name: "",
                        optionsText: "",
                      },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add attribute
                </Button>
              </div>

              <div className="space-y-2.5">
                {attributeDrafts.map((attr, index) => (
                  <div
                    key={attr.id}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_1fr_auto] sm:items-end"
                  >
                    <TextField
                      name={`attr-name-${index}`}
                      value={attr.name}
                      onChange={(value) =>
                        setAttributeDrafts((current) =>
                          current.map((item) =>
                            item.id === attr.id ? { ...item, name: value } : item,
                          ),
                        )
                      }
                    >
                      <Label>Attribute name</Label>
                      <Input placeholder="e.g. Size" />
                    </TextField>

                    <TextField
                      name={`attr-options-${index}`}
                      value={attr.optionsText}
                      onChange={(value) =>
                        setAttributeDrafts((current) =>
                          current.map((item) =>
                            item.id === attr.id
                              ? { ...item, optionsText: value }
                              : item,
                          ),
                        )
                      }
                    >
                      <Label>Options (comma separated)</Label>
                      <Input placeholder="e.g. S, M, L, XL" />
                    </TextField>

                    {attributeDrafts.length > 1 && (
                      <Button
                        isIconOnly
                        variant="dangerSoft"
                        aria-label="Remove attribute"
                        onClick={() =>
                          setAttributeDrafts((current) =>
                            current.filter((item) => item.id !== attr.id),
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <p className="text-[11px] font-medium text-slate-600">
                {combinations.length} variation
                {combinations.length === 1 ? "" : "s"} will be created
                {combinations.length > 100 ? " (maximum 100 allowed)" : ""}.
              </p>

              {combinations.length > 0 && combinations.length <= 100 && (
                <div className="max-h-80 overflow-auto rounded-lg border border-slate-200 bg-white">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-3 py-2 font-bold">Variation</th>
                        <th className="px-3 py-2 font-bold">SKU</th>
                        <th className="px-3 py-2 font-bold">Regular price</th>
                        <th className="px-3 py-2 font-bold">Sale price</th>
                        {form.manageStock && (
                          <th className="px-3 py-2 font-bold">Stock</th>
                        )}
                        <th className="px-3 py-2 text-right font-bold">Image</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {combinations.map((combination) => {
                        const key = variationKey(combination);
                        const override = variantOverrides[key] ?? {};
                        const label = combination
                          .map((c) => `${c.name}: ${c.option}`)
                          .join(" · ");

                        return (
                          <tr key={key} className="align-middle">
                            <td className="px-3 py-2 font-medium text-slate-800">
                              <div className="flex items-center gap-2">
                                {override.imageUrl ? (
                                  <img
                                    src={override.imageUrl}
                                    alt={label}
                                    className="h-6 w-6 rounded border border-slate-200 object-cover"
                                  />
                                ) : null}
                                <span>{label}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                aria-label={`SKU for ${label}`}
                                placeholder="Optional"
                                value={override.sku ?? ""}
                                onChange={(e) =>
                                  setOverride(key, "sku", e.target.value)
                                }
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                aria-label={`Regular price for ${label}`}
                                placeholder={form.regularPrice || "0"}
                                value={override.regularPrice ?? ""}
                                onChange={(e) =>
                                  setOverride(
                                    key,
                                    "regularPrice",
                                    e.target.value,
                                  )
                                }
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                aria-label={`Sale price for ${label}`}
                                placeholder={form.salePrice || "—"}
                                value={override.salePrice ?? ""}
                                onChange={(e) =>
                                  setOverride(key, "salePrice", e.target.value)
                                }
                              />
                            </td>
                            {form.manageStock && (
                              <td className="px-3 py-2">
                                <Input
                                  type="number"
                                  min={0}
                                  aria-label={`Stock for ${label}`}
                                  placeholder={form.stockQuantity || "0"}
                                  value={override.stockQuantity ?? ""}
                                  onChange={(e) =>
                                    setOverride(
                                      key,
                                      "stockQuantity",
                                      e.target.value,
                                    )
                                  }
                                />
                              </td>
                            )}
                            <td className="px-3 py-2 text-right">
                              <Button
                                size="sm"
                                variant={
                                  override.imageUrl ? "primary" : "tertiary"
                                }
                                onClick={() => setImageModal({ key, label })}
                              >
                                <ImagePlus className="h-3.5 w-3.5" />
                                {override.imageUrl ? "Set" : "Image"}
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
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
          <Button variant="tertiary" href="/products">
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

      {imageModal && (
        <Modal.Backdrop
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen) setImageModal(null);
          }}
        >
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-[460px]">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>Variation image</Modal.Heading>
                <p className="text-[11px] text-slate-500">{imageModal.label}</p>
              </Modal.Header>
              <Modal.Body>
                <ImageUploadField
                  value={variantOverrides[imageModal.key]?.imageUrl ?? ""}
                  onChange={(value) =>
                    setOverride(imageModal.key, "imageUrl", value)
                  }
                  onUploaded={(id) =>
                    setVariantOverrides((current) => ({
                      ...current,
                      [imageModal.key]: {
                        ...current[imageModal.key],
                        imageId: id,
                      },
                    }))
                  }
                />
              </Modal.Body>
              <Modal.Footer>
                {variantOverrides[imageModal.key]?.imageUrl ? (
                  <Button
                    variant="dangerSoft"
                    onClick={() => {
                      setVariantOverrides((current) => ({
                        ...current,
                        [imageModal.key]: {
                          ...current[imageModal.key],
                          imageUrl: "",
                          imageId: null,
                        },
                      }));
                    }}
                  >
                    Clear
                  </Button>
                ) : null}
                <Button variant="primary" onClick={() => setImageModal(null)}>
                  Done
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      )}
    </div>
  );
}
