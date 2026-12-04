"use client";

import { useEffect, useState } from "react";
import { Label, ListBox, Select } from "@heroui/react";
import { loadProductCategories } from "@/lib/action/products";
import type { WooProductCategory } from "@/types";

interface ProductCategoryPickerProps {
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  initialCategories?: WooProductCategory[];
}

export default function ProductCategoryPicker({
  selectedIds,
  onChange,
  initialCategories,
}: ProductCategoryPickerProps) {
  const [categories, setCategories] = useState<WooProductCategory[]>(
    initialCategories ?? [],
  );
  const [loading, setLoading] = useState(initialCategories === undefined);

  useEffect(() => {
    if (initialCategories !== undefined) return;
    let active = true;
    loadProductCategories()
      .then((data) => {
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
  }, [initialCategories]);

  const selectedKeys = selectedIds.map(String);

  return (
    <Select
      fullWidth
      selectionMode="multiple"
      aria-label="Categories"
      placeholder={loading ? "Loading categories…" : "Select categories"}
      isDisabled={loading || categories.length === 0}
      value={selectedKeys}
      onChange={(keys) => {
        const next = Array.isArray(keys)
          ? keys.map((key) => Number(key)).filter((id) => Number.isFinite(id))
          : [];
        onChange(next);
      }}
    >
      <Label>Categories</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox selectionMode="multiple">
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
  );
}
