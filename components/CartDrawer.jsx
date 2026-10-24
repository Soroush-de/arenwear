"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "./CartProvider";
import GarmentArt from "./GarmentArt";
import { FREE_SHIP } from "@/lib/pricing";
import { validPhoto } from "@/lib/product-images";
import { fa, toman, money } from "@/lib/format";

export function RunnerTrack({ subtotal, discount = 0 }) {
  const done = Math.max(0, subtotal - discount);
  const p = Math.min(1, done / FREE_SHIP);
  const left = Math.max(0, FREE_SHIP - done);
  return (
    <div className="track" aria-label="پیشرفت تا ارسال رایگان">
      <p className="track-msg">
        {subtotal === 0 ? (
          <>
            ارسال برای خریدهای بالای <b>{money(FREE_SHIP)}</b> تومان رایگان است
          </>
        ) : left > 0 ? (
          <>
            فقط <b>{money(left)}</b> تومان تا ارسال رایگان
          </>
        ) : (
          <b>ارسال رایگان برای تو فعال شد</b>
        )}
      </p>
      <div
        className="track-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p * 100)}
      >
        <span className="track-fill" style={{ width: `${p * 100}%` }} />
        <span
          className="track-dot"
          style={{ insetInlineStart: `calc(${p * 100}% - 7px)` }}
        />
        <span className="track-flag" aria-hidden="true">
          ⚑
        </span>
      </div>
    </div>
  );
}

export function CartLine({ item, compact = false }) {
  const { setQty, remove } = useCart();
  return (
    <li className={`line${compact ? " compact" : ""}`}>
      <Link
        href={`/product/${item.slug}`}
        className={`line-art${validPhoto(item.image) ? " has-photo" : ""}`}
        aria-label={item.name}
      >
        {validPhoto(item.image) ? (
          <Image src={item.image} alt="" fill sizes="96px" className="photo" />
        ) : (
          <GarmentArt
            type={item.category}
            color={item.colorHex}
            label={item.name}
          />
        )}
      </Link>
      <div className="line-body">
        <Link href={`/product/${item.slug}`} className="line-name">
          {item.name}
        </Link>
        <p className="line-meta">
          {item.colorName} · سایز {fa(item.size)}
        </p>
        {item.bundle && (
          <Link href={`/bundles#${item.bundle}`} className="line-bundle">
            ست «{item.bundleName}»
          </Link>
        )}
        <div className="line-row">
          <div className="qty" role="group" aria-label="تعداد">
            <button
              type="button"
              onClick={() => setQty(item.key, item.qty - 1)}
              aria-label="کم کردن"
              disabled={item.qty <= 1}
            >
              −
            </button>
            <output>{fa(item.qty)}</output>
            <button
              type="button"
              onClick={() => setQty(item.key, item.qty + 1)}
              aria-label="زیاد کردن"
              disabled={item.qty >= 9}
            >
              +
            </button>
          </div>
          <b className="line-price">
            {item.listPrice > item.price && <s className="line-old">{money(item.listPrice * item.qty)}</s>}
            {toman(item.price * item.qty)}
          </b>
        </div>
      </div>
      <button
        type="button"
        className="line-x"
        onClick={() => remove(item.key)}
        aria-label={`حذف ${item.name}`}
      >
        ×
      </button>
    </li>
  );
}

export default function CartDrawer() {
  const c = useCart();
  const { open, closeCart, items } = c;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("lock");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lock");
    };
  }, [open, closeCart]);

  return (
    <>
      <div
        className={`scrim${open ? " on" : ""}`}
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        className={`drawer${open ? " on" : ""}`}
        aria-label="سبد خرید"
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <header className="drawer-head">
          <h2>
            سبد خرید <span className="pill">{fa(c.count)}</span>
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={closeCart}
            aria-label="بستن سبد"
          >
            ×
          </button>
        </header>
        <RunnerTrack subtotal={c.subtotal} discount={c.discount} />
        {items.length === 0 ? (
          <div className="empty">
            <p>سبدت هنوز خالیه. اولین حرکت رو بزن.</p>
            <Link href="/shop" className="btn" onClick={closeCart}>
              برو به فروشگاه
            </Link>
          </div>
        ) : (
          <>
            <ul className="lines">
              {items.map((i) => (
                <CartLine key={i.key} item={i} compact />
              ))}
            </ul>
            <footer className="drawer-foot">
              <div className="sum">
                <span>جمع کالاها</span>
                <b>{toman(c.subtotal)}</b>
              </div>
              {c.discount > 0 && (
                <div className="sum good">
                  <span>تخفیف</span>
                  <b>−{toman(c.discount)}</b>
                </div>
              )}
              <div className="sum">
                <span>ارسال</span>
                <b>{c.shipping === 0 ? "رایگان" : toman(c.shipping)}</b>
              </div>
              <Link
                href="/checkout"
                className="bg-[#E11D2E] dark:bg-[#EE2A3B] rounded-full w-full h-12 px-6.5 text-white flex justify-center items-center "
                onClick={closeCart}
              >
                ادامه و ثبت سفارش · {toman(c.total)}
              </Link>
              <Link href="/cart" className="textlink" onClick={closeCart}>
                مشاهده‌ی کامل سبد
              </Link>
            </footer>
          </>
        )}
      </aside>
      <div
        className={`toast${c.toast ? " on" : ""}`}
        role="status"
        aria-live="polite"
      >
        {c.toast}
      </div>
    </>
  );
}
