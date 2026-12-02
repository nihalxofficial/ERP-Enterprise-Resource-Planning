"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@heroui/react";
import type { WooProductCategory } from "@/types";

interface ProductCategoryPickerProps {
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export default function ProductCategoryPicker({
  selectedIds,
  onChange,
}: ProductCategoryPickerProps) {
  const [categories, setCategories] = useState<WooProductCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/products/categories", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : []))
      .then((data: WooProductCategory[]) => {
        if (active && Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const toggle = (id: number, checked: boolean) => {
    onChange(
      checked
        ? Array.from(new Set([...selectedIds, id]))
        : selectedIds.filter((item) => item !== id),
    );
  };

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-slate-700">Categories</p>
      {loading ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
          Loading categories…
        </p>
      ) : categories.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
          No categories found.
        </p>
      ) : (
        <div className="grid max-h-36 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-3 sm:grid-cols-2">
          {categories.map((category) => (
            <Checkbox
              key={category.id}
              aria-label={category.name}
              isSelected={selectedIds.includes(category.id)}
              onChange={(isSelected) => toggle(category.id, isSelected)}
            >
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <span className="text-xs text-slate-700">{category.name}</span>
              </Checkbox.Content>
            </Checkbox>
          ))}
        </div>
      )}
    </div>
  );
}
