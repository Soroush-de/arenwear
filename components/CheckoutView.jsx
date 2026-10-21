"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { TextArea } from "@heroui/react";
import { useRouter } from "next/navigation";
import Field from "./Field";
import SiteSelect from "./SiteSelect";
import { useCart } from "./CartProvider";
import { CouponBox, Summary } from "./CartView";
import GarmentArt from "./GarmentArt";
import { calcTotals, EXPRESS_COST, SHIP_COST } from "@/lib/pricing";
import { fa, MOBILE, toEn, toman } from "@/lib/format";
import { ORDERS_KEY } from "@/lib/orders";
import { validPhoto } from "@/lib/product-images";

const PROVINCES = [
  "اصفهان",
  "تهران",
  "فارس",
  "خراسان رضوی",
  "آذربایجان شرقی",
  "خوزستان",
  "یزد",
  "البرز",
  "مازندران",
  "گیلان",
  "سایر استان‌ها",
];

export default function CheckoutView() {
  const c = useCart();
  const router = useRouter();
  const [v, setV] = useState({
    name: "",
    mobile: "",
    province: "اصفهان",
    city: "اصفهان",
    address: "",
    postal: "",
    note: "",
  });
  const [ship, setShip] = useState("normal");
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [fail, setFail] = useState("");

  const express = ship === "express";
  const t = calcTotals(c.items, c.coupon, express);
  const set = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.value }));
    setErr((s) => ({ ...s, [k]: "" }));
  };

  const validate = () => {
    const e = {};
    if (v.name.trim().length < 3) e.name = "نام و نام خانوادگی را کامل بنویس";
    if (!MOBILE.test(toEn(v.mobile.trim())))
      e.mobile = "شماره‌ی موبایل معتبر نیست (مثل ۰۹۱۲۳۴۵۶۷۸۹)";
    if (!v.city.trim()) e.city = "شهر را بنویس";
    if (v.address.trim().length < 10) e.address = "نشانی کامل‌تر لازم است";
    if (!/^\d{10}$/.test(toEn(v.postal.trim())))
      e.postal = "کدپستی باید ۱۰ رقم باشد";
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setFail("");
    if (!validate()) {
      const first = document.querySelector(".field-err");
      first?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            ...v,
            mobile: toEn(v.mobile.trim()),
            postal: toEn(v.postal.trim()),
          },
          items: c.items,
          coupon: c.coupon,
          shipping: ship,
        }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.message || "ثبت سفارش انجام نشد");
      const order = { ...j.order, items: c.items, customer: v };
      try {
        const old = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
        localStorage.setItem(
          ORDERS_KEY,
          JSON.stringify([order, ...old].slice(0, 20)),
        );
      } catch {}
      setPlaced(true);
      c.clear();
      router.push(`/order/${order.id}`);
    } catch (e) {
      setFail(e.message || "مشکلی پیش آمد، دوباره تلاش کن");
      setBusy(false);
    }
  };

  if (!c.ready || placed)
    return (
      <div className="page">
        <p className="muted">در حال بارگذاری…</p>
      </div>
    );
  if (c.items.length === 0) {
    return (
      <div className="page">
        <div className="empty">
          <p>سبدت خالیه، چیزی برای تسویه نیست.</p>
          <Link href="/shop" className="btn">
            برو به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="shop-head">
        <p className="eyebrow">مرحله‌ی ۲ از ۳</p>
        <h1>اطلاعات ارسال و پرداخت</h1>
      </header>
      <form className="cart-grid" onSubmit={submit} noValidate>
        <div className="stack">
          <section className="panel" aria-labelledby="f1">
            <h2 id="f1">مشخصات گیرنده</h2>
            <div className="two">
              <Field id="name" label="نام و نام خانوادگی" error={err.name}>
                <input
                  id="name"
                  autoComplete="name"
                  value={v.name}
                  onChange={set("name")}
                />
              </Field>
              <Field id="mobile" label="شماره‌ی موبایل" error={err.mobile}>
                <input
                  id="mobile"
                  inputMode="numeric"
                  autoComplete="tel"
                  dir="ltr"
                  placeholder="09123456789"
                  value={v.mobile}
                  onChange={set("mobile")}
                />
              </Field>
              <Field id="province" label="استان" error={err.province}>
                <SiteSelect
                  label="استان"
                  value={v.province}
                  options={PROVINCES.map((p) => ({ id: p, label: p }))}
                  onChange={(province) => set("province")({ target: { value: province } })}
                />
              </Field>
              <Field id="city" label="شهر" error={err.city}>
                <input
                  id="city"
                  autoComplete="address-level2"
                  value={v.city}
                  onChange={set("city")}
                />
              </Field>
            </div>
            <Field id="address" label="نشانی کامل" error={err.address}>
              <TextArea
                id="address"
                minLength={1}
                autoComplete="street-address"
                value={v.address}
                onChange={set("address")}
              />
            </Field>
            <div className="two">
              <Field id="postal" label="کدپستی" error={err.postal}>
                <input
                  id="postal"
                  inputMode="numeric"
                  dir="ltr"
                  value={v.postal}
                  onChange={set("postal")}
                />
              </Field>
              <Field id="note" label="توضیحات (اختیاری)" error={err.note}>
                <input id="note" value={v.note} onChange={set("note")} />
              </Field>
            </div>
          </section>

          <section className="panel" aria-labelledby="f2">
            <h2 id="f2">نحوه‌ی ارسال</h2>
            <div className="radios" role="radiogroup" aria-label="نحوه‌ی ارسال">
              <label className={`radio${ship === "normal" ? " on" : ""}`}>
                <input
                  type="radio"
                  name="ship"
                  checked={ship === "normal"}
                  onChange={() => setShip("normal")}
                />
                <span>
                  <b>ارسال عادی</b>
                  <small>
                    ۲ تا ۴ روز کاری ·{" "}
                    {t.free ? "رایگان" : toman(SHIP_COST)}
                  </small>
                </span>
              </label>
              <label className={`radio${ship === "express" ? " on" : ""}`}>
                <input
                  type="radio"
                  name="ship"
                  checked={ship === "express"}
                  onChange={() => setShip("express")}
                />
                <span>
                  <b>ارسال اکسپرس</b>
                  <small>تحویل فردا · {toman(EXPRESS_COST)}</small>
                </span>
              </label>
            </div>
          </section>

          <section className="panel" aria-labelledby="f3">
            <h2 id="f3">پرداخت</h2>
            <div className="radios">
              <label className="radio on">
                <input type="radio" name="pay" checked readOnly />
                <span>
                  <b>پرداخت آنلاین با کارت بانکی</b>
                  <small>
                    انتقال به درگاه امن (در نسخه‌ی نمایشی شبیه‌سازی می‌شود)
                  </small>
                </span>
              </label>
            </div>
          </section>
        </div>

        <div className="stack">
          <div className="panel">
            <h2>کالاها</h2>
            <ul className="mini">
              {c.items.map((i) => (
                <li key={i.key}>
                  <span className={`mini-art${validPhoto(i.image) ? " has-photo" : ""}`}>
                    {validPhoto(i.image) ? (
                      <Image src={i.image} alt="" fill sizes="56px" className="photo" />
                    ) : (
                      <GarmentArt
                        type={i.category}
                        color={i.colorHex}
                        label={i.name}
                      />
                    )}
                  </span>
                  <span className="mini-txt">
                    <b>{i.name}</b>
                    <small>
                      {i.colorName} · {fa(i.size)} · {fa(i.qty)} عدد
                    </small>
                  </span>
                </li>
              ))}
            </ul>
            <Link href="/cart" className="textlink">
              ویرایش سبد
            </Link>
          </div>
          <CouponBox />
          <div className="summary">
            <h2>خلاصه‌ی سفارش</h2>
            <div className="sum">
              <span>جمع کالاها</span>
              <b>{toman(t.subtotal)}</b>
            </div>
            {t.discount > 0 && (
              <div className="sum good">
                <span>تخفیف</span>
                <b>−{toman(t.discount)}</b>
              </div>
            )}
            <div className="sum">
              <span>ارسال</span>
              <b>{t.shipping === 0 ? "رایگان" : toman(t.shipping)}</b>
            </div>
            <div className="sum total">
              <span>مبلغ قابل پرداخت</span>
              <b>{toman(t.total)}</b>
            </div>
            {fail && (
              <p className="err" role="alert">
                {fail}
              </p>
            )}
            <button type="submit" className="btn block" disabled={busy}>
              {busy ? "در حال اتصال به درگاه…" : `پرداخت ${toman(t.total)}`}
            </button>
            <p className="muted hint">
              با ثبت سفارش، <Link href="/terms" className="textlink">قوانین و مقررات</Link> و <Link href="/privacy" className="textlink">حریم خصوصی</Link> آرن را می‌پذیری.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
