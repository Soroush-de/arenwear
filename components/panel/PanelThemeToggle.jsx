"use client";

import { Button } from "@heroui/react";
import { useTheme, ThemeIcon } from "@/components/ThemeToggle";

export default function PanelThemeToggle() {
  const { theme, toggle, ref } = useTheme();

  return (
    <Button
      ref={ref}
      isIconOnly
      variant="ghost"
      className="pn-icon-button"
      onPress={toggle}
      aria-label={theme === "dark" ? "تغییر به پوسته‌ی روشن" : "تغییر به پوسته‌ی تیره"}
    >
      <ThemeIcon theme={theme} />
    </Button>
  );
}
