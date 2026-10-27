"use client";

import { useEffect } from "react";
import { Printer } from "lucide-react";

/** دکمه‌ی چاپ صفحه‌ی فاکتور. با ‎?print=1‎ خودش پنجره‌ی چاپ را باز می‌کند (بعد از لود فونت و چیدمان). */
export default function PrintActions({ autoPrint }) {
  useEffect(() => {
    if (!autoPrint) return undefined;
    let timer;
    document.fonts.ready.then(() => {
      timer = setTimeout(() => window.print(), 300);
    });
    return () => clearTimeout(timer);
  }, [autoPrint]);

  return (
    <button type="button" className="inv-btn" onClick={() => window.print()}>
      <Printer size={18} aria-hidden="true" />
      چاپ فاکتور
    </button>
  );
}
