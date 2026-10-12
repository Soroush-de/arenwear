"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GarmentArt from "./GarmentArt";
import { ORDERS_KEY } from "@/lib/orders";
import { fa, toman } from "@/lib/format";

const STEPS = ["ثبت شد", "در حال آماده‌سازی", "تحویل به پست", "تحویل شد"];

export function loadOrders() {
  try { return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]"); } catch { return []; }
}

export default function OrderView({ id }) {
  const [state, setState] = useState({ ready: false, order: null });
  useEffect(() => { setState({ ready: true, order: loadOrders().find((o) => o.id === id) || null }); }, [id]);

  if (!state.ready) return <div className="page"><p className="muted">در حال بارگذاری…</p></div>;
  const o = state.order;
  if (!o) {
    return (
      <div className="page"><div className="empty"><p>این سفارش روی این دستگاه پیدا نشد.</p><Link href="/shop" className="btn">بازگشت به فروشگاه</Link></div></div>
    );
  }
  return (
    <div className="page narrow">
      <header className="shop-head">
        <p className="eyebrow">مرحله‌ی ۳ از ۳</p>
        <h1>سفارشت ثبت شد</h1>
        <p className="muted">کد پیگیری: <b dir="ltr" className="code">{o.code}</b></p>
      </header>
      <ol className="steps" aria-label="وضعیت سفارش">
        {STEPS.map((s, i) => <li key={s} className={i === 0 ? "on" : ""}><span>{fa(i + 1)}</span>{s}</li>)}
      </ol>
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
