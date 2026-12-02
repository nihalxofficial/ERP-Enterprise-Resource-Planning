"use client";

import { Label, ListBox, Select } from "@heroui/react";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  className?: string;
  hideLabel?: boolean;
}

export default function FilterSelect({
  label,
  value,
  options,
  onChange,
  className = "w-full sm:w-[160px]",
  hideLabel = false,
}: FilterSelectProps) {
  return (
    <Select
      className={className}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(next) => onChange(String(next ?? options[0]?.value ?? ""))}
    >
      {!hideLabel && (
        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {label}
        </Label>
      )}
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((option) => (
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
  );
}