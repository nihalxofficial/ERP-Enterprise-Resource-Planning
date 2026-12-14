"use client";

import { useEffect, useState } from "react";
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
import { Layers, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ImageUploadField from "@/components/ui/ImageUploadField";
import ProductCategoryPicker from "@/components/products/ProductCategoryPicker";
import ProductVariationDialog from "@/components/products/ProductVariationDialog";
import {
  loadProductCost,
  saveProductCost,
  updateProductSafe,
} from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";
import { stripHtml } from "@/lib/format";
import { PRODUCT_STATUS_OPTIONS } from "@/lib/product-options";
import type { ProductDetail } from "@/types";

interface ProductEditDialogProps {
  open: boolean;
  product: ProductDetail | null;
  loading: boolean;
  onClose: () => void;
  onSaved: () => void;
  onVariationsChanged?: () => void;
}

export default function ProductEditDialog({
  open,
  product,
  loading,
  onClose,
  onSaved,
  onVariationsChanged,
}: ProductEditDialogProps) {
  const router = useRouter();
  const [form, setForm] = useState(() => ({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    status: (product?.status ?? "publish") as string,
    type: (product?.type ?? "simple") as string,
    regularPrice: product ? String(product.regularPrice || product.price) : "",
    salePrice:
      product && product.salePrice > 0 ? String(product.salePrice) : "",
    cost: "",
    manageStock: product?.manageStock ?? true,
    stockQuantity:
      product?.stockQuantity !== null && product?.stockQuantity !== undefined
        ? String(product?.stockQuantity)
        : "0",
    lowStockAmount:
      product?.lowStockAmount !== null && product?.lowStockAmount !== undefined
        ? String(product?.lowStockAmount)
        : "2",
    description: stripHtml(product?.description ?? ""),
    imageUrl: product?.image ?? "",
    categoryIds: product?.categoryIds ?? ([] as number[]),
  }));
  const [attributeDrafts, setAttributeDrafts] = useState<
    Array<{ id: string; name: string; optionsText: string }>
  >(() =>
    (product?.attributeOptions ?? []).map((attr, idx) => ({
      id: `attr-${idx}-${attr.name}`,
      name: attr.name,
      optionsText: attr.options.join(", "),
    })),
  );
  const totalVariationStock = (product?.variations ?? []).reduce(
    (sum, variation) => sum + (variation.stock_quantity ?? 0),
    0,
  );
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [addVariationOpen, setAddVariationOpen] = useState(false);

  useEffect(() => {
    if (!product) return;

    loadProductCost(product.id)
      .then((row) => {
        setForm((current) => ({
          ...current,
          cost: row?.cost !== undefined ? String(row.cost) : "",
        }));
      })
      .catch(() => undefined);
  }, [product]);

  const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const isVariableMode = form.type === "variable";

  const submit = async () => {
    if (!product) return;

    if (!isVariableMode) {
      const reg = Number(form.regularPrice);
      const sale = form.salePrice.trim() !== "" ? Number(form.salePrice) : null;

      if (!form.regularPrice.trim() || !Number.isFinite(reg) || reg < 0) {
        setError("Enter a valid regular price.");
        return;
      }

      if (sale !== null && (!Number.isFinite(sale) || sale < 0 || sale >= reg)) {
        setError("Sale price must be zero or more and less than regular price.");
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const attributesPayload = isVariableMode
        ? attributeDrafts
            .map((attr, index) => ({
              name: attr.name.trim(),
              options: Array.from(
                new Set(
                  attr.optionsText
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),
                ),
              ),
              position: index,
              visible: true,
              variation: true,
            }))
            .filter((attr) => attr.name.length > 0 && attr.options.length > 0)
        : undefined;

      const result = await updateProductSafe(product.id, {
        name: form.name,
        sku: form.sku,
        status: form.status as ProductDetail["status"],
        type: form.type as "simple" | "variable",
        ...(!isVariableMode
          ? {
              regularPrice: form.regularPrice.trim(),
              salePrice: form.salePrice.trim(),
              manageStock: form.manageStock,
              ...(form.manageStock
                ? { stockQuantity: Number(form.stockQuantity) || 0 }
                : {}),
              lowStockAmount: Number(form.lowStockAmount) || 0,
            }
          : {
              manageStock: false,
              attributes: attributesPayload,
            }),
        description: form.description,
        categoryIds: form.categoryIds,
        ...(form.imageUrl !== (product.image ?? "")
          ? { imageUrl: form.imageUrl }
          : {}),
      });
      if (!result.ok) {
        throw new Error(result.error);
      }
      await saveProductCost(product.id, Number(form.cost) || 0);
      toast.success("Product updated.");
      onSaved();
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Product could not be updated.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal.Backdrop
        isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[640px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>
              {product ? `Edit ${product.name}` : "Edit product"}
            </Modal.Heading>
            <p className="text-[11px] text-slate-500">
              Changes are saved to WooCommerce.
            </p>
          </Modal.Header>

          <Modal.Body>
            {loading || !product ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Loading product…
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <TextField
                      isRequired
                      name="name"
                      value={form.name}
                      onChange={(value) => setField("name", value)}
                    >
                      <Label>Name</Label>
                      <Input />
                    </TextField>
                  </div>

                  <TextField
                    name="sku"
                    value={form.sku}
                    onChange={(value) => setField("sku", value)}
                  >
                    <Label>SKU</Label>
                    <Input />
                  </TextField>

                  {product.type === "variable" ? (
                    <Select
                      fullWidth
                      aria-label="Product type"
                      value={form.type}
                      onChange={(value) =>
                        setField("type", String(value ?? "variable"))
                      }
                    >
                      <Label>Product type</Label>
                      <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                      </Select.Trigger>
                      <Select.Popover>
                        <ListBox>
                          <ListBox.Item id="variable" textValue="Variable">
                            Variable
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                          <ListBox.Item id="simple" textValue="Simple">
                            Simple
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        </ListBox>
                      </Select.Popover>
                    </Select>
                  ) : (
                    <div className="flex h-9 items-center self-end rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600">
                      Simple product
                    </div>
                  )}

                  <Select
                    fullWidth
                    aria-label="Product status"
                    placeholder="Status"
                    value={form.status}
                    onChange={(value) =>
                      setField("status", String(value ?? "publish"))
                    }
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
                  />

                  {product.type === "variable" && form.type === "simple" && (
                    <div className="sm:col-span-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700">
                      Changing to Simple will delete all variations. This cannot
                      be undone.
                    </div>
                  )}

                  {isVariableMode ? (
                    <div className="sm:col-span-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] text-amber-800">
                      Variable product prices are set per variation in WooCommerce. Use{" "}
                      <span className="font-semibold">Manage variations</span> below to update prices.
                    </div>
                  ) : (
                    <>
                      <TextField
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
                    </>
                  )}

                  

                  <div className="sm:col-span-2">
                    <ImageUploadField
                      value={form.imageUrl}
                      onChange={(value) => setField("imageUrl", value)}
                    />
                  </div>

                  {!isVariableMode && (
                    <>
                      <div className="sm:col-span-2">
                        <Checkbox
                          aria-label="Manage stock"
                          name="manageStock"
                          isSelected={form.manageStock}
                          onChange={(isSelected) =>
                            setField("manageStock", isSelected)
                          }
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
                            <Label>Stock quantity</Label>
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
                    </>
                  )}

                  {isVariableMode && (
                    <div className="sm:col-span-2 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                          Attributes
                        </p>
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
                      {attributeDrafts.length === 0 ? (
                        <p className="text-[11px] text-slate-500">
                          No attributes yet. Add an attribute (e.g. Size, Color) to create variations.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {attributeDrafts.map((attr, idx) => (
                            <div
                              key={attr.id}
                              className="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr_auto] sm:items-end"
                            >
                              <TextField
                                name={`edit-attr-name-${idx}`}
                                value={attr.name}
                                onChange={(value) =>
                                  setAttributeDrafts((current) =>
                                    current.map((item) =>
                                      item.id === attr.id
                                        ? { ...item, name: value }
                                        : item,
                                    ),
                                  )
                                }
                              >
                                <Label>Name</Label>
                                <Input placeholder="e.g. Size" />
                              </TextField>
                              <TextField
                                name={`edit-attr-options-${idx}`}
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
                                <Input placeholder="S, M, L" />
                              </TextField>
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
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {product.type === "variable" && form.type === "variable" && (
                    <div className="sm:col-span-2 rounded-xl border border-sky-200 bg-sky-50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
                            Variations
                          </p>
                          <p className="mt-0.5 text-[11px] text-sky-700">
                            {product.variations.length} variations ·{" "}
                            {totalVariationStock} total stock
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setAddVariationOpen(true)}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add variation
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              onClose();
                              router.push(`/products/${product.id}`);
                            }}
                          >
                            <Layers className="h-3.5 w-3.5" />
                            Manage variations
                          </Button>
                        </div>
                      </div>
                      {product.attributes.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {product.attributes.map((attribute) => (
                            <span
                              key={attribute}
                              className="rounded-md border border-sky-200 bg-white px-2 py-0.5 text-[10px] text-sky-700"
                            >
                              {attribute}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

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
                  <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                    {error}
                  </Card>
                )}
              </div>
            )}
          </Modal.Body>

          <Modal.Footer>
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isPending={saving}
              disabled={loading || !product}
              onClick={submit}
            >
              <Save />
              Save changes
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
      </Modal.Backdrop>

      {addVariationOpen && product && (
        <ProductVariationDialog
          open
          product={product}
          variation={null}
          defaultPrice={String(
            product.variations[0]?.regular_price ||
              product.variations[0]?.price ||
              (product.regularPrice > 0 ? product.regularPrice : "") ||
              "",
          )}
          defaultSalePrice={form.salePrice}
          onClose={() => setAddVariationOpen(false)}
          onSaved={() => {
            setAddVariationOpen(false);
            onVariationsChanged?.();
          }}
        />
      )}
    </>
  );
}