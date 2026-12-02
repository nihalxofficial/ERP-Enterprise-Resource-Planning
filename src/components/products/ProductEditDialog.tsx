"use client";

import { useState } from "react";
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
import Button from "@/components/ui/Button";
import ImageUploadField from "@/components/ui/ImageUploadField";
import { PRODUCT_STATUS_OPTIONS } from "@/lib/product-options";
import type { ProductDetail } from "@/types";

interface ProductEditDialogProps {
  open: boolean;
  product: ProductDetail | null;
  loading: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function ProductEditDialog({
  open,
  product,
  loading,
  onClose,
  onSaved,
}: ProductEditDialogProps) {
  const [form, setForm] = useState(() => ({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    status: (product?.status ?? "publish") as string,
    regularPrice: product ? String(product.price) : "",
    salePrice: "",
    manageStock: product?.manageStock ?? true,
    stockQuantity:
      product?.stockQuantity !== null && product?.stockQuantity !== undefined
        ? String(product?.stockQuantity)
        : "0",
    lowStockAmount:
      product?.lowStockAmount !== null && product?.lowStockAmount !== undefined
        ? String(product?.lowStockAmount)
        : "2",
    description: product?.description ?? "",
    imageUrl: product?.image ?? "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async () => {
    if (!product) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          sku: form.sku,
          status: form.status,
          regularPrice: form.regularPrice,
          salePrice: form.salePrice,
          manageStock: form.manageStock,
          ...(form.manageStock
            ? { stockQuantity: Number(form.stockQuantity) || 0 }
            : {}),
          lowStockAmount: Number(form.lowStockAmount) || 0,
          description: form.description,
          imageUrl: form.imageUrl,
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Product could not be updated.");
      }

      onSaved();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Product could not be updated.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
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

                  <div className="sm:col-span-2">
                    <ImageUploadField
                      value={form.imageUrl}
                      onChange={(value) => setField("imageUrl", value)}
                    />
                  </div>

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

                {product.type === "variable" && (
                  <Card className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-[11px] leading-relaxed text-sky-700 shadow-none">
                    Variable product: variation stock is managed per size/color.
                    Open the product detail to adjust a variation.
                  </Card>
                )}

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
              Save changes
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}