import { Clock, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import { fa, money } from "@/lib/format";

export default function OrdersStats({ summary }) {
  const stats = [
    { id: "count", label: "سفارش‌ها", value: fa(summary.orderCount), unit: "عدد", Icon: ShoppingBag },
    { id: "revenue", label: "جمع فروش", value: money(summary.revenue), unit: "تومان", Icon: Wallet, hint: "بدون سفارش‌های لغوشده" },
    { id: "average", label: "میانگین هر سفارش", value: money(summary.averageOrderValue), unit: "تومان", Icon: TrendingUp },
    { id: "awaiting", label: "منتظر بررسی", value: fa(summary.awaitingReviewCount), unit: "سفارش", Icon: Clock, isHighlighted: true },
  ];

  return (
    <section className="pn-stats" aria-label="خلاصه‌ی نتیجه‌ی فیلترها">
      {stats.map(({ id, label, value, unit, hint, Icon, isHighlighted }, index) => (
        <article
          key={id}
          className="pn-stat"
          data-highlighted={isHighlighted ? "true" : undefined}
          style={{ "--index": index }}
        >
          <span className="pn-stat-icon">
            <Icon size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="pn-stat-label">{label}</p>
            <p className="pn-stat-value">
              <strong>{value}</strong>
              <small>{unit}</small>
            </p>
            {hint && <p className="pn-stat-hint">{hint}</p>}
          </div>
        </article>
      ))}
    </section>
  );
}
