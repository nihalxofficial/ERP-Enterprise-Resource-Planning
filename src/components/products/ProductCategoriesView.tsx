"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  Chip,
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

export default function ProductCategoriesView({
  initialCategories,
}: {
  initialCategories: WooProductCategory[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [parent, setParent] = useState("0");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));

  const refresh = async () => {
    const response = await fetch("/api/products/categories", {
      cache: "no-store",
    });
    if (response.ok) {
      setCategories((await response.json()) as WooProductCategory[]);
    }
  };

  const submit = async () => {
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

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
      const payload = (await response.json()) as WooProductCategory & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Category could not be created.");
      }

      setName("");
      setParent("0");
      setDescription("");
      setImageUrl("");
      setSuccess(`Category "${payload.name}" added to WooCommerce.`);
      await refresh();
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
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/products")}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to products
          </Button>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Product categories
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Create and view WooCommerce product categories.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <FolderPlus className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">Add category</h2>
          </div>

          <div className="space-y-4">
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

            <ImageUploadField value={imageUrl} onChange={setImageUrl} />

            <TextField
              name="description"
              value={description}
              onChange={setDescription}
            >
              <Label>Description</Label>
              <TextArea rows={3} placeholder="Optional category description" />
            </TextField>

            {error && (
              <Card className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-[11px] text-rose-700 shadow-none">
                {error}
              </Card>
            )}

            {success && (
              <Card className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-[11px] text-emerald-700 shadow-none">
                {success}
              </Card>
            )}

            <Button
              variant="primary"
              className="w-full"
              isPending={saving}
              onClick={submit}
            >
              Create category
            </Button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">
              Existing categories
            </h2>
            <Chip size="sm" variant="soft">
              <Chip.Label>{categories.length} total</Chip.Label>
            </Chip>
          </div>

          {categories.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              No categories found in WooCommerce.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <th className="px-4 py-3 font-bold">Name</th>
                    <th className="px-4 py-3 font-bold">Slug</th>
                    <th className="px-4 py-3 font-bold">Parent</th>
                    <th className="px-4 py-3 text-right font-bold">Products</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categories.map((category) => (
                    <tr key={category.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-xs font-semibold text-slate-800">
                        {category.name}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-500">
                        {category.slug}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-500">
                        {category.parent
                          ? (categoryMap.get(category.parent) ?? `#${category.parent}`)
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                        {category.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
