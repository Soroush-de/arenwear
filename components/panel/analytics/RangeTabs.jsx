"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { RANGES } from "@/lib/panel/analytics/ranges";

/** انتخاب بازه‌ی زمانی؛ در آدرس (?range=) ذخیره می‌شود و صفحه از سرور دوباره ساخته می‌شود. */
export default function RangeTabs({ activeId }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="pn-segmented" role="group" aria-label="بازه‌ی زمانی" data-pending={isPending ? "true" : undefined}>
      {RANGES.map((range) => (
        <button
          key={range.id}
          type="button"
          aria-pressed={range.id === activeId}
          onClick={() => startTransition(() => router.replace(`${pathname}?range=${range.id}`, { scroll: false }))}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
