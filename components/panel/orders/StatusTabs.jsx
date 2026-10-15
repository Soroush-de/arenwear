import { ORDER_STATUSES } from "@/lib/panel/order-status";
import { ALL } from "@/lib/panel/order-filters";
import { fa } from "@/lib/format";

export default function StatusTabs({ selectedStatus, statusCounts, totalCount, onSelect }) {
  const tabs = [
    { id: ALL, label: "همه", count: totalCount, tone: "neutral" },
    ...ORDER_STATUSES.map((status) => ({ ...status, count: statusCounts[status.id] })),
  ];

  return (
    <div className="pn-status-tabs" role="group" aria-label="فیلتر بر اساس وضعیت">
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
  );
}
