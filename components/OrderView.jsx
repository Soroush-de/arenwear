"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GarmentArt from "./GarmentArt";
import { ORDERS_KEY } from "@/lib/orders";
import { fa, toman } from "@/lib/format";
import { formatPersianDate, formatTime } from "@/lib/panel/date-labels";
import { ORDER_STEPS, stepIndexOf, useLiveOrders } from "./useLiveOrders";

const HEADINGS = {
  registered: "سفارشت ثبت شد",
  processing: "سفارشت در حال آماده‌سازی است",
  shipped: "سفارشت تحویل پست شد",
  delivered: "سفارشت تحویل شد",
  cancelled: "این سفارش لغو شده است",
};

function TrackingBox({ code }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }
  return (
    <div className="track-box" role="status">
      <div>
        <p className="muted">کد رهگیری مرسوله</p>
        <b dir="ltr" className="code">{code}</b>
      </div>
      <button type="button" className="btn ghost sm" onClick={copy}>{copied ? "کپی شد" : "کپی کد"}</button>
    </div>
  );
}

export function loadOrders() {
  try { return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]"); } catch { return []; }
}

export default function OrderView({ id }) {
  const [state, setState] = useState({ ready: false, order: null });
  useEffect(() => { setState({ ready: true, order: loadOrders().find((o) => o.id === id) || null }); }, [id]);
  // وضعیت و کد رهگیری تازه از سرور می‌آید (هر ۳۰ ثانیه تازه می‌شود).
  const [live] = useLiveOrders(state.order ? [state.order] : [], { poll: true });

  if (!state.ready) return <div className="page"><p className="muted">در حال بارگذاری…</p></div>;
  const o = live ?? state.order;
  if (!o) {
    return (
      <div className="page"><div className="empty"><p>این سفارش روی این دستگاه پیدا نشد.</p><Link href="/shop" className="btn">بازگشت به فروشگاه</Link></div></div>
    );
  }
  return (
    <div className="page narrow">
      <header className="shop-head">
        <p className="eyebrow">پیگیری سفارش</p>
        <h1>{HEADINGS[o.status] ?? HEADINGS.registered}</h1>
        <p className="muted">کد پیگیری: <b dir="ltr" className="code">{o.code}</b></p>
      </header>
      {o.status === "cancelled" ? (
        <p className="order-cancelled" role="status">این سفارش لغو شده است. برای پیگیری با پشتیبانی تماس بگیر.</p>
      ) : (
        <ol className="steps" aria-label="وضعیت سفارش">
          {ORDER_STEPS.map((s, i) => {
            const current = stepIndexOf(o.status);
            return <li key={s} className={i < current ? "done" : i === current ? "on" : ""} aria-current={i === current ? "step" : undefined}><span>{fa(i + 1)}</span>{s}</li>;
          })}
        </ol>
      )}
      {o.trackingCode && (o.status === "shipped" || o.status === "delivered") && <TrackingBox code={o.trackingCode} />}
      {o.updatedAt && <p className="muted order-updated">آخرین به‌روزرسانی: {formatPersianDate(o.updatedAt)}، {formatTime(o.updatedAt)}</p>}
      <div className="panel">
        <h2>کالاهای سفارش</h2>
        <ul className="mini">
          {o.items.map((i) => (
            <li key={i.key}>
              <span className="mini-art"><GarmentArt type={i.category} color={i.colorHex} label={i.name} /></span>
              <span className="mini-txt"><b>{i.name}</b><small>{i.colorName} · {fa(i.size)} · {fa(i.qty)} عدد</small></span>
              <b>{toman(i.price * i.qty)}</b>
            </li>
          ))}
        </ul>
        <div className="sum"><span>ارسال</span><b>{o.totals.shipping === 0 ? "رایگان" : toman(o.totals.shipping)}</b></div>
        {o.totals.discount > 0 && <div className="sum good"><span>تخفیف</span><b>−{toman(o.totals.discount)}</b></div>}
        <div className="sum total"><span>مبلغ پرداختی</span><b>{toman(o.totals.total)}</b></div>
      </div>
      <div className="panel">
        <h2>ارسال به</h2>
        <p>{o.customer.name} · <span dir="ltr">{o.customer.mobile}</span></p>
        <p className="muted">{o.customer.province}، {o.customer.city}، {o.customer.address}</p>
      </div>
      <div className="row-btns"><Link href="/shop" className="btn">ادامه‌ی خرید</Link><Link href="/account" className="btn ghost">همه‌ی سفارش‌ها</Link></div>
    </div>
  );
}
