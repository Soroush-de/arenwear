"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import ProductCard from "./ProductCard";
import { loadOrders } from "./OrderView";
import { products } from "@/lib/products";
import { fa, toman } from "@/lib/format";

export default function AccountView() {
  const { wish } = useCart();
  const [orders, setOrders] = useState(null);
  useEffect(() => { setOrders(loadOrders()); }, []);
  const liked = products.filter((p) => wish.includes(p.id));

  return (
    <div className="page">
      <header className="shop-head"><p className="eyebrow">حساب من</p><h1>سفارش‌ها و علاقه‌مندی‌ها</h1></header>

      <section className="section tight" aria-labelledby="o-t">
        <div className="sec-head"><h2 id="o-t">سفارش‌های من</h2></div>
        {orders === null ? <p className="muted">در حال بارگذاری…</p> : orders.length === 0 ? (
          <div className="empty"><p>هنوز سفارشی ثبت نکرده‌ای.</p><Link href="/shop" className="btn">شروع خرید</Link></div>
        ) : (
          <ul className="orders">
            {orders.map((o) => (
              <li key={o.id}>
                <div><b dir="ltr" className="code">{o.code}</b><p className="muted">{fa(o.items.reduce((n, i) => n + i.qty, 0))} کالا</p></div>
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
    </div>
  );
}
