import { ChevronLeft } from "lucide-react";
import CustomerAvatar from "./CustomerAvatar";
import ShippingBadge from "./ShippingBadge";
import StatusPill from "./StatusPill";
import { fa, money } from "@/lib/format";

const COLUMNS = ["کد سفارش", "مشتری", "تاریخ ثبت", "اقلام", "ارسال", "مبلغ", "وضعیت"];

/** جدول دسکتاپ. روی موبایل به‌جای این، OrderCardList نمایش داده می‌شود. */
export default function OrdersTable({ orders, selectedOrderId, onOpenOrder }) {
  return (
    <div className="pn-table-scroll">
      <table className="pn-table">
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
            <th scope="col">
              <span className="pn-visually-hidden">باز کردن جزئیات</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order, index) => (
            <tr
              key={order.id}
              className="pn-row"
              data-selected={order.id === selectedOrderId ? "true" : undefined}
              style={{ "--index": index }}
              onClick={() => onOpenOrder(order.id)}
            >
              <td>
                <button type="button" className="pn-code">
                  {order.code}
                </button>
              </td>
              <td>
                <span className="pn-customer">
                  <CustomerAvatar name={order.customer.name} />
                  <span className="pn-customer-text">
                    <strong>{order.customer.name}</strong>
                    <small dir="ltr">{fa(order.customer.mobile)}</small>
                  </span>
                </span>
              </td>
              <td>
                <span className="pn-stack">
                  <strong>{order.dateLabel}</strong>
                  <small>{order.timeLabel}</small>
                </span>
              </td>
              <td>{fa(order.itemCount)} کالا</td>
              <td>
                <ShippingBadge methodId={order.shippingMethod} />
              </td>
              <td>
                <span className="pn-money">
                  <strong>{money(order.totals.total)}</strong>
                  <small>تومان</small>
                </span>
              </td>
              <td>
                <StatusPill statusId={order.status} />
              </td>
              <td className="pn-row-arrow">
                <ChevronLeft size={18} aria-hidden="true" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
