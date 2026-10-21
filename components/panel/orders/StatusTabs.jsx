"use client";

import { useEffect, useRef } from "react";
import { ORDER_STATUSES } from "@/lib/panel/order-status";
import { ALL } from "@/lib/panel/order-filters";
import { fa } from "@/lib/format";

export default function StatusTabs({ selectedStatus, statusCounts, totalCount, onSelect }) {
  const tabs = [
    { id: ALL, label: "همه", count: totalCount, tone: "neutral" },
    ...ORDER_STATUSES.map((status) => ({ ...status, count: statusCounts[status.id] })),
  ];

  const listRef = useRef(null);

  // روی موبایل نوار تب‌ها اسکرول افقی دارد؛ تب فعال را وسط می‌آوریم تا همیشه دیده شود.
  useEffect(() => {
    const list = listRef.current;
    const activeTab = list?.querySelector('[aria-pressed="true"]');
    if (!list || !activeTab) return;
    // فقط خود نوار اسکرول می‌شود (نه کل صفحه). در RTL مقدار scrollLeft منفی است، پس با اختلاف مرکزها کار می‌کنیم.
    const delta = activeTab.getBoundingClientRect().left + activeTab.offsetWidth / 2 - (list.getBoundingClientRect().left + list.clientWidth / 2);
    list.scrollBy({ left: delta, behavior: "smooth" });
  }, [selectedStatus]);

  return (
    <div className="pn-status-tabs-wrap">
      <div ref={listRef} className="pn-status-tabs" role="group" aria-label="فیلتر بر اساس وضعیت">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className="pn-status-tab"
            data-tone={tab.tone}
            aria-pressed={selectedStatus === tab.id}
            onClick={() => onSelect(tab.id)}
          >
            <span className="pn-status-dot" aria-hidden="true" />
            {tab.label}
            <span className="pn-status-count">{fa(tab.count)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
