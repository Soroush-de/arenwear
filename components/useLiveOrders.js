"use client";

import { useEffect, useMemo, useState } from "react";

const POLL_INTERVAL_MS = 30_000;

/**
 * نسخه‌ی ذخیره‌شده‌ی سفارش در مرورگر فقط لحظه‌ی ثبت را می‌داند؛ وضعیت و کد رهگیری تازه از سرور می‌آید.
 * اگر سرور سفارش را نشناسد (مثلاً حافظه‌ی موقت ری‌استارت شده) همان نسخه‌ی محلی می‌ماند.
 */
export function useLiveOrders(localOrders, { poll = false } = {}) {
  const [live, setLive] = useState({});
  const idsKey = (localOrders ?? []).map((order) => order.id).join(",");

  useEffect(() => {
    if (!idsKey) return undefined;
    let isActive = true;

    async function refresh() {
      try {
        const response = await fetch("/api/orders/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: idsKey.split(",") }),
          cache: "no-store",
        });
        const data = await response.json();
        if (isActive && data.ok) setLive(data.orders);
      } catch {
        // قطعی شبکه: همان وضعیت قبلی نشان داده می‌شود.
      }
    }

    refresh();
    const timerId = poll ? setInterval(() => !document.hidden && refresh(), POLL_INTERVAL_MS) : null;
    return () => {
      isActive = false;
      if (timerId) clearInterval(timerId);
    };
  }, [idsKey, poll]);

  return useMemo(() => (localOrders ?? []).map((order) => ({ ...order, ...(live[order.id] ?? {}) })), [localOrders, live]);
}

export const ORDER_STEPS = ["ثبت شد", "در حال آماده‌سازی", "تحویل به پست", "تحویل شد"];
const STEP_INDEX = { registered: 0, processing: 1, shipped: 2, delivered: 3 };

export const stepIndexOf = (status) => STEP_INDEX[status] ?? 0;

export const STATUS_TEXT = {
  registered: { label: "ثبت‌شده", tone: "info" },
  processing: { label: "در حال آماده‌سازی", tone: "warning" },
  shipped: { label: "تحویل پست شد", tone: "violet" },
  delivered: { label: "تحویل شد", tone: "success" },
  cancelled: { label: "لغو شده", tone: "danger" },
};
