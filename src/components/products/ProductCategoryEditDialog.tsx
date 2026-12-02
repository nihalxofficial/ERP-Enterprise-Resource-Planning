"use client";

import { useState } from "react";
import {
  Card,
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
import type { WooProductCategory } from "@/types";

interface ProductCategoryEditDialogProps {
  open: boolean;
  category: WooProductCategory;
  categories: WooProductCategory[];
  onClose: () => void;
  onSaved: () => void;
}

export default function ProductCategoryEditDialog({
  open,
  category,
  categories,
  onClose,
  onSaved,
}: ProductCategoryEditDialogProps) {
  const [name, setName] = useState(category.name);
  const [parent, setParent] = useState(String(category.parent || 0));
  const [description, setDescription] = useState(category.description ?? "");
  const [imageUrl, setImageUrl] = useState(category.image?.src ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const parentOptions = categories.filter((item) => item.id !== category.id);

  const submit = async () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/products/categories/${category.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          parent: Number(parent) || 0,
          description: description.trim(),
          ...(imageUrl !== (category.image?.src ?? "")
            ? { imageUrl: imageUrl.trim() }
            : {}),
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Category could not be updated.");
      }

      onSaved();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Category could not be updated.",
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
        <Modal.Dialog className="sm:max-w-[520px]">
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>Edit {category.name}</Modal.Heading>
            <p className="text-[11px] text-slate-500">
              Changes are saved to WooCommerce.
            </p>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-4">
              <TextField isRequired name="name" value={name} onChange={setName}>
                <Label>Name</Label>
                <Input />
              </TextField>

              <Select
                fullWidth
                aria-label="Parent category"
                value={parent}
                onChange={(value) => setParent(String(value ?? "0"))}
              >
                <Label>Parent category</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item id="0" textValue="None (top-level)">
                      None (top-level)
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                    {parentOptions.map((item) => (
                      <ListBox.Item
                        key={item.id}
                        id={String(item.id)}
                        textValue={item.name}
                      >
                        {item.name}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </Select.Popover>
              </Select>

              <ImageUploadField value={imageUrl} onChange={setImageUrl} />

              <TextField
                name="description"
                value={description}
                onChange={setDescription}
              >
                <Label>Description</Label>
                <TextArea rows={3} />
              </TextField>

              {error && (
                <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                  {error}
                </Card>
              )}
            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" isPending={saving} onClick={submit}>
              Save changes
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
