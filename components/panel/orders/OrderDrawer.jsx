"use client";

import { useState, useSyncExternalStore } from "react";
import { Drawer, useOverlayState } from "@heroui/react";
import { MapPin, Phone, StickyNote, Ticket } from "lucide-react";
import GarmentArt from "@/components/GarmentArt";
import CustomerAvatar from "./CustomerAvatar";
import CopyButton from "./CopyButton";
import OrderStatusEditor from "./OrderStatusEditor";
import ShippingBadge from "./ShippingBadge";
import StatusPill from "./StatusPill";
import PrintInvoiceLink from "./PrintInvoiceLink";
import { fa, money, toman } from "@/lib/format";

const MOBILE_QUERY = "(max-width: 640px)";

/** روی موبایل دراور از پایین باز می‌شود (در دسترس انگشت شست)؛ روی دسکتاپ سایدبار می‌ماند. */
function useIsMobile() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(MOBILE_QUERY);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

function Section({ title, children }) {
  return (
    <section className="pn-drawer-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function CustomerSection({ customer }) {
  const fullAddress = `${customer.province}، ${customer.city}، ${customer.address} (کدپستی ${customer.postal})`;

  return (
    <Section title="مشتری">
      <div className="pn-customer pn-customer-large">
        <CustomerAvatar name={customer.name} />
        <strong>{customer.name}</strong>
      </div>

      <ul className="pn-detail-list">
        <li>
          <Phone size={16} aria-hidden="true" />
          <a href={`tel:${customer.mobile}`} dir="ltr" className="pn-tel">
            {fa(customer.mobile)}
          </a>
          <CopyButton text={customer.mobile} label="کپی شماره‌ی موبایل" />
        </li>
        <li>
          <MapPin size={16} aria-hidden="true" />
          <span>
            {customer.province}، {customer.city}
            <br />
            {customer.address}
            <br />
            <small>کدپستی: {fa(customer.postal)}</small>
          </span>
          <CopyButton text={fullAddress} label="کپی آدرس کامل" />
        </li>
      </ul>

      {customer.note && (
        <p className="pn-note">
          <StickyNote size={16} aria-hidden="true" />
          {customer.note}
        </p>
      )}
    </Section>
  );
}

function ItemsSection({ lines }) {
  return (
    <Section title="اقلام سفارش">
      <ul className="pn-lines">
        {lines.map((line) => (
          <li key={`${line.slug}-${line.size}-${line.colorName}`} className="pn-line">
            <span className="pn-thumb">
              <GarmentArt type={line.categoryId} color={line.colorHex} label={line.productName} />
            </span>
            <span className="pn-line-text">
              <strong>{line.productName}</strong>
              <small>
                سایز {fa(line.size)} · {line.colorName}{line.isBundle ? " · قیمت ست" : ""}
              </small>
              <small>
                {fa(line.quantity)} × {money(line.unitPrice)}
              </small>
            </span>
            <span className="pn-money">
              <strong>{money(line.lineTotal)}</strong>
              <small>تومان</small>
            </span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function TotalsSection({ order }) {
  const { subtotal, discount, shipping, total } = order.totals;

  return (
    <Section title="پرداخت و ارسال">
      <dl className="pn-totals">
        <div>
          <dt>جمع اقلام</dt>
          <dd>{toman(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div>
            <dt>
              <Ticket size={14} aria-hidden="true" /> تخفیف {order.couponCode && <bdi dir="ltr">({order.couponCode})</bdi>}
            </dt>
            <dd className="pn-discount">− {toman(discount)}</dd>
          </div>
        )}
        <div>
          <dt>
            هزینه‌ی ارسال <ShippingBadge methodId={order.shippingMethod} />
          </dt>
          <dd>{shipping === 0 ? "رایگان" : toman(shipping)}</dd>
        </div>
        {order.trackingCode && (
          <div>
            <dt>کد رهگیری</dt>
            <dd className="pn-tracking">
              <bdi dir="ltr">{order.trackingCode}</bdi>
              <CopyButton text={order.trackingCode} label="کپی کد رهگیری" />
            </dd>
          </div>
        )}
        <div className="pn-totals-final">
          <dt>مبلغ نهایی</dt>
          <dd>{toman(total)}</dd>
        </div>
      </dl>
    </Section>
  );
}

function TimelineSection({ history }) {
  return (
    <Section title="تاریخچه‌ی وضعیت">
      <ol className="pn-timeline">
        {history.map((entry, index) => (
          <li key={`${entry.statusId}-${index}`}>
            <strong>{entry.statusLabel}</strong>
            <small>
              {entry.dateLabel}، {entry.timeLabel} · {entry.actorName}
            </small>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export default function OrderDrawer({ order, onClose }) {
  const isMobile = useIsMobile();
  const state = useOverlayState({
    isOpen: Boolean(order),
    onOpenChange: (isOpen) => {
      if (!isOpen) onClose();
    },
  });

  // هنگام انیمیشن بسته‌شدن، order دیگر وجود ندارد؛ آخرین سفارش را نگه می‌داریم تا محتوا نپرد.
  const [lastOrder, setLastOrder] = useState(order);
  if (order && order !== lastOrder) setLastOrder(order);
  const shownOrder = order ?? lastOrder;

  return (
    <Drawer state={state}>
      <Drawer.Backdrop variant="blur">
        <Drawer.Content placement={isMobile ? "bottom" : "right"} className={isMobile ? "pn-drawer pn-drawer--sheet" : "pn-drawer"}>
          <Drawer.Dialog className="pn-drawer-dialog" aria-label={shownOrder ? `جزئیات سفارش ${shownOrder.code}` : "جزئیات سفارش"}>
            {shownOrder && (
              <>
                {isMobile && <span className="pn-sheet-handle" aria-hidden="true" />}
                <Drawer.Header className="pn-drawer-header">
                  <div>
                    <p className="pn-drawer-kicker">سفارش</p>
                    <h2 className="pn-drawer-title">{shownOrder.code}</h2>
                    <p className="pn-drawer-date">
                      {shownOrder.dateLabel}، {shownOrder.timeLabel}
                    </p>
                  </div>
                  <div className="pn-drawer-head-actions">
                    <PrintInvoiceLink code={shownOrder.code} />
                    <StatusPill statusId={shownOrder.status} />
                  </div>
                </Drawer.Header>

                <Drawer.CloseTrigger aria-label="بستن جزئیات سفارش" />

                <Drawer.Body className="pn-drawer-body">
                  <CustomerSection customer={shownOrder.customer} />
                  <ItemsSection lines={shownOrder.lines} />
                  <TotalsSection order={shownOrder} />
                  <TimelineSection history={shownOrder.history} />
                </Drawer.Body>

                <Drawer.Footer className="pn-drawer-footer">
                  <OrderStatusEditor orderId={shownOrder.id} currentStatus={shownOrder.status} trackingCode={shownOrder.trackingCode} />
                </Drawer.Footer>
              </>
            )}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
