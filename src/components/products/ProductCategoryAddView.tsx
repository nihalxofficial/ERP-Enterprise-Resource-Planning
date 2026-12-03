"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  Input,
  Label,
  ListBox,
  Select,
  TextArea,
  TextField,
} from "@heroui/react";
import { ArrowLeft, FolderPlus } from "lucide-react";
import Button from "@/components/ui/Button";
import ImageUploadField from "@/components/ui/ImageUploadField";
import type { WooProductCategory } from "@/types";

export default function ProductCategoryAddView({
  categories,
}: {
  categories: WooProductCategory[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [parent, setParent] = useState("0");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/products/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          parent: Number(parent) || 0,
          description: description.trim(),
          imageUrl: imageUrl.trim(),
        }),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Category could not be created.");
      }

      router.push("/products/categories");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Category could not be created.",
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
          onClick={() => router.push("/products/categories")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to categories
        </Button>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Add category
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Create a new WooCommerce product category.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 soft-card sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <FolderPlus className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-slate-900">Category details</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField isRequired name="name" value={name} onChange={setName}>
            <Label>Name</Label>
            <Input placeholder="e.g. Punjabi" />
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
                {categories.map((category) => (
                  <ListBox.Item
                    key={category.id}
                    id={String(category.id)}
                    textValue={category.name}
                  >
                    {category.name}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          <div className="sm:col-span-2">
            <ImageUploadField value={imageUrl} onChange={setImageUrl} />
          </div>

          <div className="sm:col-span-2">
            <TextField
              name="description"
              value={description}
              onChange={setDescription}
            >
              <Label>Description</Label>
              <TextArea rows={3} placeholder="Optional category description" />
            </TextField>
          </div>
        </div>

        {error && (
          <Card className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
            {error}
          </Card>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <Button
            variant="tertiary"
            onClick={() => router.push("/products/categories")}
          >
            Cancel
          </Button>
          <Button variant="primary" isPending={saving} onClick={submit}>
            Create category
          </Button>
        </div>
      </div>
    </div>
  );
}
