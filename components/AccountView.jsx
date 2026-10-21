"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import ProductCard from "./ProductCard";
import { useCustomer } from "./CustomerProvider";
import { loadOrders } from "./OrderView";
import { STATUS_TEXT, useLiveOrders } from "./useLiveOrders";
import { fa, toman } from "@/lib/format";
import { ordersOfMobile } from "@/lib/orders";

export default function AccountView({ products }) {
  const { wish } = useCart();
  const { customer, ready, openAuth, signOut } = useCustomer();
  const localOrders = useMemo(() => (customer ? ordersOfMobile(loadOrders(), customer.mobile) : null), [customer]);
  const orders = useLiveOrders(localOrders);
  const liked = products.filter((p) => wish.includes(p.id));

  return (
    <div className="page">
      <header className="shop-head"><p className="eyebrow">حساب من</p><h1>{customer ? customer.name : "سفارش‌ها و علاقه‌مندی‌ها"}</h1>{customer && <p className="muted" dir="ltr">{customer.mobile}</p>}</header>

      <section className="section tight" aria-labelledby="o-t">
        <div className="sec-head"><h2 id="o-t">سفارش‌های من</h2></div>
        {!ready ? <p className="muted">در حال بارگذاری…</p> : !customer ? (
          <div className="empty"><p>برای دیدن سفارش‌هایت وارد شو؛ سفارش‌های قبلی با همین شماره‌ی موبایل خودکار اینجا می‌آیند.</p><button type="button" className="btn" onClick={openAuth}>ورود یا ثبت‌نام</button></div>
        ) : orders.length === 0 ? (
          <div className="empty"><p>هنوز سفارشی ثبت نکرده‌ای.</p><Link href="/shop" className="btn">شروع خرید</Link></div>
        ) : (
          <ul className="orders">
            {orders.map((o) => (
              <li key={o.id}>
                <div>
                  <b dir="ltr" className="code">{o.code}</b>
                  <p className="muted">{fa(o.items.reduce((n, i) => n + i.qty, 0))} کالا</p>
                  {o.status && STATUS_TEXT[o.status] && <span className="ord-status" data-tone={STATUS_TEXT[o.status].tone}>{STATUS_TEXT[o.status].label}</span>}
                  {o.trackingCode && o.status === "shipped" && <p className="muted ord-track">کد رهگیری: <b dir="ltr" className="code">{o.trackingCode}</b></p>}
                </div>
                <b>{toman(o.totals.total)}</b>
                <Link href={`/order/${o.id}`} className="btn ghost sm">جزئیات</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section tight" aria-labelledby="w-t">
        <div className="sec-head"><h2 id="w-t">علاقه‌مندی‌ها</h2></div>
        {liked.length === 0 ? <p className="muted">با زدن قلب روی هر محصول، اینجا ذخیره‌اش می‌کنیم.</p> : <div className="grid">{liked.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
      </section>

      {customer && <button type="button" className="btn ghost" onClick={signOut}>خروج از حساب</button>}
    </div>
  );
}
