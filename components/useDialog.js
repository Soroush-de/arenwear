"use client";

import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * رفتار استاندارد مودال: Escape می‌بندد، فوکوس داخل مودال می‌ماند (Tab و Shift+Tab می‌چرخد)،
 * اسکرول صفحه قفل می‌شود و بعد از بسته‌شدن، فوکوس به دکمه‌ای که مودال را باز کرد برمی‌گردد.
 * ref برگشتی را روی پنل مودال بگذار. initialFocus (اختیاری) یک ref برای اولین فوکوس است.
 */
export function useDialog({ open, onClose, initialFocus }) {
  const panel = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose; // تابع تازه‌ی والد، بدون راه‌اندازی دوباره‌ی effect و پرش فوکوس

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    document.documentElement.classList.add("lock");
    (initialFocus?.current ?? panel.current?.querySelector(FOCUSABLE))?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") {
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lock");
      previous?.focus?.();
    };
  }, [open, initialFocus]);

  return panel;
}
