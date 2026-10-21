"use client";

import { ListBox, Select } from "@heroui/react";

/** سلکت هیرو یو‌آی برای سایت. options: [{ id, label }]. برچسب را Field یا صفحه می‌دهد. */
export default function SiteSelect({ label, value, options, onChange, className = "", ...rest }) {
  return (
    <Select
      className={`site-select ${className}`}
      aria-label={label}
      aria-describedby={rest["aria-describedby"]}
      isInvalid={rest["aria-invalid"] === true}
      value={value}
      onChange={(key) => onChange(String(key))}
    >
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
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
