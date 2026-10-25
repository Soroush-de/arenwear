"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import GarmentArt from "./GarmentArt";
import Dial from "./Dial";
import ProductCard from "./ProductCard";
import { useDialog } from "./useDialog";
import { useCart } from "./CartProvider";
import { COLORS, percentOff } from "@/lib/products";
import { fa, money, toman } from "@/lib/format";
import LogoShape from "./LogoShape";
import Reviews from "./Reviews";
import BundleOffer from "./BundleOffer";
import { coverFor, galleryFor } from "@/lib/product-images";

const GUIDE = [
  ["S", "۸۸–۹۴", "۷۴–۷۸", "۱۶۰–۱۷۰"],
  ["M", "۹۴–۱۰۰", "۷۸–۸۴", "۱۷۰–۱۷۵"],
  ["L", "۱۰۰–۱۰۸", "۸۴–۹۲", "۱۷۵–۱۸۰"],
  ["XL", "۱۰۸–۱۱۶", "۹۲–۱۰۰", "۱۸۰–۱۸۶"],
  ["XXL", "۱۱۶–۱۲۴", "۱۰۰–۱۰۸", "۱۸۶–۱۹۲"],
  ["XXXL", "۱۲۴–۱۳۲", "۱۰۸–۱۱۶", "۱۹۲–۲۰۰"],
];

export default function ProductView({ product, related, catLabel, bundles = [] }) {
  const { add, closeCart, wish, toggleWish, notify } = useCart();
  const router = useRouter();
  const [ci, setCi] = useState(0);
  const [view, setView] = useState(0);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  const guidePanel = useDialog({ open: guide, onClose: () => setGuide(false) });
  const [err, setErr] = useState(false);
  // رنگ‌هایی که مشتری رویشان دست برده؛ عکس اصلی‌شان پیش‌بارگذاری می‌شود تا تعویض رنگ فوری باشد.
  const [warm, setWarm] = useState([]);

  const key = product.colors[ci];
  const color = { key, ...COLORS[key] };
  const off = percentOff(product);
  const liked = wish.includes(product.id);
  const needSize = !(product.sizes.length === 1);

  const submit = (go) => {
    const s = size || (product.sizes.length === 1 ? product.sizes[0] : "");
    if (!s) { setErr(true); notify("اول سایز را انتخاب کن"); return; }
    add(product, { size: s, color, qty });
    if (go) {
      closeCart();
      router.push("/checkout");
    }
  };

  const views = [
    { label: "نمای کلی", cls: "v0" },
    { label: "جزئیات پارچه", cls: "v1" },
    { label: "روی تیره", cls: "v2" },
  ];

  // محصول با عکس: گالری عکس‌ها؛ بدون عکس: همان گرافیک SVG با سه نما.
  const photos = galleryFor(product, key);
  const photoIndex = Math.min(view, Math.max(photos.length - 1, 0));
  const stepPhoto = (delta) => setView((photoIndex + delta + photos.length) % photos.length);
  const pickColor = (index) => {
    setCi(index);
    setView(0);
  };
  const warmColor = (colorKey) => setWarm((current) => (current.includes(colorKey) ? current : [...current, colorKey]));

  return (
    <div className="page pdp">
      <nav className="crumbs" aria-label="مسیر">
        <Link href="/">خانه</Link><span>/</span><Link href="/shop">فروشگاه</Link><span>/</span><Link href={`/shop?category=${product.category}`}>{catLabel}</Link>
      </nav>

      <div className="pdp-grid">
        <div className="gallery">
          {photos.length > 0 ? (
            <>
              <div className="stage has-photo">
                <Image key={photos[photoIndex]} src={photos[photoIndex]} alt={`${product.name}، ${color.name}، تصویر ${fa(photoIndex + 1)}`} fill sizes="(max-width: 959px) 100vw, 50vw" priority={photoIndex === 0} className="photo" />
                {photos.length > 1 && (
                  <>
                    {/* جهت فلش‌ها برای راست‌به‌چپ است: «قبلی» سمت شروع (راست) و «بعدی» سمت پایان (چپ). */}
                    <button type="button" className="stage-nav prev" onClick={() => stepPhoto(-1)} aria-label="تصویر قبلی"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
                    <button type="button" className="stage-nav next" onClick={() => stepPhoto(1)} aria-label="تصویر بعدی"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
                  </>
                )}
                {off > 0 && <span className="badge off big">{fa(off)}٪ تخفیف</span>}
              </div>
              {photos.length > 1 && (
                <div className="thumbs photos" role="group" aria-label="تصویرهای محصول">
                  {photos.map((src, i) => (
                    <button key={src} type="button" className={`thumb photo-thumb has-photo${i === photoIndex ? " on" : ""}`} aria-pressed={i === photoIndex} aria-label={`نمایش تصویر ${fa(i + 1)}`} onClick={() => setView(i)}>
                      <Image src={src} alt="" fill sizes="120px" className="photo" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className={`stage ${views[view].cls}`}>
                <span className="tile-word" aria-hidden="true"><LogoShape /></span>
                <div className="stage-art"><GarmentArt type={product.category} color={color.hex} label={`${product.name}، ${color.name}`} /></div>
                {off > 0 && <span className="badge off big">{fa(off)}٪ تخفیف</span>}
              </div>
              <div className="thumbs" role="group" aria-label="نماهای محصول">
                {views.map((v, i) => (
                  <button key={v.cls} type="button" className={`thumb ${v.cls}${i === view ? " on" : ""}`} aria-pressed={i === view} onClick={() => setView(i)}>
                    <GarmentArt type={product.category} color={color.hex} label={v.label} />
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="info">
          <p className="eyebrow">{catLabel}{product.tag === "new" ? " · جدید" : product.tag === "best" ? " · پرفروش" : ""}</p>
          <h1>{product.name}</h1>
          {product.reviews > 0 && <p className="rating"><span aria-hidden="true">★</span> {fa(product.rating.toFixed(1))} <small className="muted">({fa(product.reviews)} نظر)</small></p>}

          <div className="price-row big">
            <b className="price">{money(product.price)} <small>تومان</small></b>
            {product.old && <s className="old">{money(product.old)}</s>}
          </div>
          <p className="muted lead">{product.desc}</p>

          <fieldset className="field">
            <legend>رنگ: <b>{color.name}</b></legend>
            <div className="swatches">
              {product.colors.map((k, i) => (
                <button key={k} type="button" className={i === ci ? "on" : ""} style={{ "--c": COLORS[k].hex }} aria-label={COLORS[k].name} aria-pressed={i === ci} onClick={() => pickColor(i)} onPointerEnter={() => warmColor(k)} onFocus={() => warmColor(k)} onTouchStart={() => warmColor(k)} />
              ))}
            </div>
            <div className="warm" aria-hidden="true">
              {warm.map((colorKey) => {
                const src = coverFor(product, colorKey);
                return src ? <Image key={colorKey} src={src} alt="" fill sizes="(max-width: 959px) 100vw, 50vw" loading="eager" fetchPriority="low" /> : null;
              })}
            </div>
          </fieldset>

          {needSize && (
            <fieldset className={`field${err && !size ? " bad" : ""}`}>
              <legend>سایز {err && !size && <em>(انتخاب کن)</em>}</legend>
              <div className="sizes lg">
                {product.sizes.map((s) => {
                  const out = product.soldOut.includes(s);
                  return <button key={s} type="button" disabled={out} className={size === s ? "on" : ""} aria-pressed={size === s} onClick={() => { setSize(s); setErr(false); }}>{fa(s)}{out && <i>تمام</i>}</button>;
                })}
              </div>
              {["tshirt", "polo", "longsleeve", "hoodie", "leggings", "shorts"].includes(product.category) && (
                <button type="button" className="textlink" onClick={() => setGuide(true)}>راهنمای سایز</button>
              )}
            </fieldset>
          )}

          <div className="buy">
            <div className="qty lg" role="group" aria-label="تعداد">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="کم کردن" disabled={qty <= 1}>−</button>
              <output>{fa(qty)}</output>
              <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="زیاد کردن" disabled={qty >= 9}>+</button>
            </div>
            <button type="button" className="btn grow" onClick={() => submit(false)}>افزودن به سبد</button>
            <button type="button" className={`icon-btn square heart-lg${liked ? " on" : ""}`} aria-pressed={liked} aria-label="علاقه‌مندی" onClick={() => { toggleWish(product.id); notify(liked ? "از علاقه‌مندی‌ها برداشته شد" : "به علاقه‌مندی‌ها اضافه شد"); }}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.6 5 6 5c2.1 0 3.4 1.1 4 2.2h4c.6-1.1 1.9-2.2 4-2.2 3.4 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            </button>
          </div>
          <button type="button" className="btn ghost block" onClick={() => submit(true)}>خرید سریع و تسویه‌حساب</button>

          <BundleOffer bundles={bundles} currentSlug={product.slug} />

          <div className="dials">
            <Dial label="کشسانی" value={product.stats[0]} />
            <Dial label="تنفس‌پذیری" value={product.stats[1]} />
            <Dial label="سبکی" value={product.stats[2]} />
          </div>

          <ul className="feat">{product.features.map((f) => <li key={f}>{f}</li>)}</ul>

          <div className="acc">
            <details><summary>ارسال و بازگشت</summary><p>ارسال در اصفهان طی ۲۴ ساعت و به سایر شهرها ۲ تا ۴ روز کاری. تا ۷ روز امکان تعویض سایز وجود دارد.</p></details>
            <details><summary>شستشو و نگهداری</summary><p>با آب سرد و حالت ملایم بشویید. از سفیدکننده و اتو مستقیم روی چاپ‌ها استفاده نکنید.</p></details>
            <details><summary>اصالت کالا</summary><p>همه‌ی محصولات آرن با برچسب اصالت و گارانتی دوخت عرضه می‌شوند.</p></details>
          </div>
        </div>
      </div>

      <Reviews slug={product.slug} />

      <section className="section tight" aria-labelledby="rel-t">
        <div className="sec-head"><h2 id="rel-t">با این‌ها هم بدو</h2></div>
        <div className="grid">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <div className="buybar">
        <div><small className="muted">{product.name}</small><b>{toman(product.price * qty)}</b></div>
        <button type="button" className="btn" onClick={() => submit(false)}>افزودن به سبد</button>
      </div>

      {guide && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="راهنمای سایز" onClick={() => setGuide(false)}>
          <div ref={guidePanel} className="modal-in" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head"><h2>راهنمای سایز</h2><button type="button" className="icon-btn" onClick={() => setGuide(false)} aria-label="بستن">×</button></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>سایز</th><th>دور سینه</th><th>دور کمر</th><th>قد (سانتی‌متر)</th></tr></thead>
                <tbody>{GUIDE.map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="muted">اندازه‌ها به سانتی‌متر و برای بدن هستند، نه لباس. بین دو سایز مردد بودی، سایز بزرگ‌تر را بگیر.</p>
          </div>
        </div>
      )}
    </div>
  );
}
