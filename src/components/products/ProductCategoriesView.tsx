"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Chip } from "@heroui/react";
import { ArrowLeft, Download, FolderOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import ProductCategoryEditDialog from "@/components/products/ProductCategoryEditDialog";
import {
  deleteProductCategory,
  loadProductCategories,
} from "@/lib/action/products";
import { getErrorMessage } from "@/lib/core/errors";
import { exportProductCategoriesCsv } from "@/lib/action/exports";
import { downloadCsv } from "@/lib/download-csv";
import type { WooProductCategory } from "@/types";

export default function ProductCategoriesView({
  initialCategories,
}: {
  initialCategories: WooProductCategory[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [editing, setEditing] = useState<WooProductCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WooProductCategory | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));

  const refresh = async () => {
    setCategories(await loadProductCategories());
    router.refresh();
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      downloadCsv(
        `product-categories-${new Date().toISOString().slice(0, 10)}.csv`,
        await exportProductCategoriesCsv(),
      );
      toast.success("Categories exported.");
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, "Export failed."));
    } finally {
      setExporting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setError("");

    try {
      await deleteProductCategory(deleteTarget.id);
      setDeleteTarget(null);
      await refresh();
      toast.success("Category deleted.");
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Category could not be deleted.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button
            variant="ghost"
            size="sm"
            href="/products"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to inventory
          </Button>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            All categories
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            View, edit, or delete WooCommerce product categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="md"
            disabled={exporting}
            onClick={exportCsv}
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? "Exporting…" : "Export CSV"}
          </Button>
          <Button
            variant="primary"
            size="md"
            href="/products/categories/add"
          >
            <Plus className="h-3.5 w-3.5" />
            Add category
          </Button>
        </div>
      </div>

      {error && (
        <Card className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 shadow-none">
          {error}
        </Card>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 soft-card">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Categories</h2>
          </div>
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
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                  <th className="px-4 py-3 font-bold">Category</th>
                  <th className="px-4 py-3 font-bold">Slug</th>
                  <th className="px-4 py-3 font-bold">Parent</th>
                  <th className="px-4 py-3 text-right font-bold">Products</th>
                  <th className="px-4 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((category) => (
                  <tr key={category.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {category.image?.src ? (
                          <span
                            className="h-8 w-8 shrink-0 rounded-lg border border-slate-200 bg-slate-100 bg-cover bg-center"
                            style={{
                              backgroundImage: `url("${category.image.src}")`,
                            }}
                            role="img"
                            aria-label={category.name}
                          />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                            <FolderOpen className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <span className="text-xs font-semibold text-slate-800">
                          {category.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {category.slug}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {category.parent
                        ? (categoryMap.get(category.parent) ??
                          `#${category.parent}`)
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-slate-700 tabular-nums">
                      {category.count}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          isIconOnly
                          variant="tertiary"
                          aria-label={`Edit ${category.name}`}
                          onClick={() => setEditing(category)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          isIconOnly
                          variant="dangerSoft"
                          aria-label={`Delete ${category.name}`}
                          onClick={() => setDeleteTarget(category)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <ProductCategoryEditDialog
          key={editing.id}
          open
          category={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refresh();
          }}
        />
      )}

      <DeleteDialog
        open={deleteTarget !== null}
        title={`Delete category "${deleteTarget?.name ?? ""}"?`}
        description="This removes the category from WooCommerce permanently. Products in this category are not deleted."
        confirmLabel="Delete category"
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
