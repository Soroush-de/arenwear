"use client";

import { Label, ListBox, Select } from "@heroui/react";

/** انتخاب‌گر هیرو یو‌آی با ظاهر یکسان برای همه‌ی فیلترها. options: [{ id, label }] */
export default function FilterSelect({ label, value, options, onChange, className = "" }) {
  return (
    <Select
      className={`pn-select ${className}`}
      value={value}
      onChange={(selectedKey) => onChange(String(selectedKey))}
      aria-label={label}
    >
      <Label>{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover dir="rtl">
        <ListBox>
          {options.map((option) => (
            <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
              {option.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
