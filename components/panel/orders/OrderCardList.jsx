import CustomerAvatar from "./CustomerAvatar";
import ShippingBadge from "./ShippingBadge";
import StatusPill from "./StatusPill";
import { fa, money } from "@/lib/format";

/** نمای موبایلِ فهرست سفارش‌ها؛ هر سفارش یک کارت قابل‌لمس است. */
export default function OrderCardList({ orders, selectedOrderId, onOpenOrder }) {
  return (
    <ul className="pn-order-cards">
      {orders.map((order, index) => (
        <li key={order.id} style={{ "--index": index }}>
          <button
            type="button"
            className="pn-order-card"
            data-selected={order.id === selectedOrderId ? "true" : undefined}
            onClick={() => onOpenOrder(order.id)}
          >
            <span className="pn-order-card-top">
              <span className="pn-code">{order.code}</span>
              <StatusPill statusId={order.status} />
            </span>

            <span className="pn-customer">
              <CustomerAvatar name={order.customer.name} />
              <span className="pn-customer-text">
                <strong>{order.customer.name}</strong>
                <small>
                  {order.customer.city} · {order.dateLabel}، {order.timeLabel}
                </small>
              </span>
            </span>

            <span className="pn-order-card-bottom">
              <ShippingBadge methodId={order.shippingMethod} />
              <span className="pn-money">
                <strong>{money(order.totals.total)}</strong>
                <small>تومان · {fa(order.itemCount)} کالا</small>
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
