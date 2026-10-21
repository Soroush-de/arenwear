"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { CartLine, RunnerTrack } from "./CartDrawer";
import { COUPONS } from "@/lib/pricing";
import { fa, toman } from "@/lib/format";

export function CouponBox() {
  const c = useCart();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    if (!code.trim()) return;
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/coupon", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, subtotal: c.subtotal }) });
      const j = await r.json();
      if (j.ok) { c.setCoupon(j.code); setMsg(j.label); setCode(""); } else setMsg(j.message || "کد معتبر نیست");
    } catch { setMsg("ارتباط برقرار نشد، دوباره تلاش کن"); }
    setBusy(false);
  };

  if (c.coupon) {
    return (
      <div className="coupon applied">
        <span>کد <b dir="ltr">{c.coupon}</b> فعال است · {COUPONS[c.coupon]?.label}</span>
        <button type="button" className="textlink" onClick={() => c.setCoupon("")}>حذف</button>
      </div>
    );
  }
  return (
    <div className="coupon">
      <label className="sr" htmlFor="cpn">کد تخفیف</label>
      <input id="cpn" value={code} onChange={(e) => setCode(e.target.value)} placeholder="کد تخفیف (مثلاً AREN10)" dir="ltr" onKeyDown={(e) => e.key === "Enter" && apply()} />
      <button type="button" className="btn ghost sm" onClick={apply} disabled={busy}>{busy ? "…" : "اعمال"}</button>
      {msg && <p className="muted msg" role="status">{msg}</p>}
    </div>
  );
}

export function Summary({ cta }) {
  const c = useCart();
  return (
    <div className="summary">
      <h2>خلاصه‌ی سفارش</h2>
      <div className="sum"><span>جمع کالاها ({fa(c.count)})</span><b>{toman(c.subtotal)}</b></div>
      {c.discount > 0 && <div className="sum good"><span>تخفیف</span><b>−{toman(c.discount)}</b></div>}
      <div className="sum"><span>ارسال</span><b>{c.shipping === 0 ? "رایگان" : toman(c.shipping)}</b></div>
      <div className="sum total"><span>مبلغ قابل پرداخت</span><b>{toman(c.total)}</b></div>
      {cta}
    </div>
  );
}

export default function CartView() {
  const c = useCart();
  if (!c.ready) return <div className="page"><p className="muted">در حال بارگذاری سبد…</p></div>;
  return (
    <div className="page">
      <header className="shop-head"><p className="eyebrow">مرحله‌ی ۱ از ۳</p><h1>سبد خرید</h1></header>
      {c.items.length === 0 ? (
        <div className="empty">
          <p>سبدت خالیه. هنوز اولین حرکت رو نزدی.</p>
          <Link href="/shop" className="btn">برو به فروشگاه</Link>
        </div>
      ) : (
        <div className="cart-grid">
          <div>
            <RunnerTrack subtotal={c.subtotal} discount={c.discount} />
            <ul className="lines">{c.items.map((i) => <CartLine key={i.key} item={i} />)}</ul>
          </div>
          <div className="stack">
            <CouponBox />
            <Summary cta={<Link href="/checkout" className="bg-[#E11D2E] dark:bg-[#EE2A3B] rounded-full w-full h-12 px-6.5 text-white flex justify-center items-center">ادامه و ثبت سفارش</Link>} />
          </div>
        </div>
      )}
    </div>
  );
}
