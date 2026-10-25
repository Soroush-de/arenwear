"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import GarmentArt from "./GarmentArt";
import { useCart } from "./CartProvider";
import { useBundlesOf } from "./BundleIndex";
import { COLORS, categoryLabel, percentOff } from "@/lib/products";
import { fa, money } from "@/lib/format";
import LogoShape from "./LogoShape";

const TAGS = { new: "جدید", best: "پرفروش", sale: "حراج" };

export default function ProductCard({ product, priority = false }) {
  const { add, toggleWish, wish, notify } = useCart();
  const [ci, setCi] = useState(0);
  const [quick, setQuick] = useState(false);
  const key = product.colors[ci];
  const color = { key, ...COLORS[key] };
  const liked = wish.includes(product.id);
  const off = percentOff(product);
  const photo = product.images?.[0];
  const bundles = useBundlesOf(product.slug);
  const bestPercent = bundles ? Math.max(...bundles.map((b) => b.percent)) : 0;

  const pick = (size) => {
    add(product, { size, color, qty: 1 });
    setQuick(false);
  };

  return (
    <article className="card">
      <div className={`tile${photo ? " has-photo" : ""}`}>
        <Link href={`/product/${product.slug}`} className="tile-link" aria-label={product.name} tabIndex={-1}>
          {photo ? (
            <Image src={photo} alt={product.name} fill sizes="(max-width: 699px) 50vw, (max-width: 1199px) 33vw, 25vw" priority={priority} className="photo" />
          ) : (
            <>
              <span className="tile-word" aria-hidden="true"><LogoShape /></span>
              <GarmentArt type={product.category} color={color.hex} label={`${product.name}، ${color.name}`} />
            </>
          )}
        </Link>
        <div className="badges">
          {product.tag && <span className={`badge ${product.tag}`}>{TAGS[product.tag]}</span>}
          {off > 0 && <span className="badge off">{fa(off)}٪−</span>}
          {bundles && <span className="badge in-bundle">ست</span>}
        </div>
        <button type="button" className={`heart${liked ? " on" : ""}`} onClick={() => { toggleWish(product.id); notify(liked ? "از علاقه‌مندی‌ها برداشته شد" : "به علاقه‌مندی‌ها اضافه شد"); }} aria-pressed={liked} aria-label="علاقه‌مندی">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.6 5 6 5c2.1 0 3.4 1.1 4 2.2h4c.6-1.1 1.9-2.2 4-2.2 3.4 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" className="quick-open" onClick={() => setQuick((v) => !v)} aria-expanded={quick}>
          {quick ? "بستن" : "افزودن سریع"}
        </button>
        <div className={`quick${quick ? " on" : ""}`} aria-hidden={!quick} inert={!quick ? true : undefined}>
          <p>سایز را انتخاب کن</p>
          <div className="sizes">
            {product.sizes.map((s) => (
              <button key={s} type="button" disabled={product.soldOut.includes(s)} onClick={() => pick(s)}>{fa(s)}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="card-info">
        <p className="card-cat">{categoryLabel(product.category)}</p>
        <h3><Link href={`/product/${product.slug}`}>{product.name}</Link></h3>
        <div className="price-row">
          <b className="price">{money(product.price)} <small>تومان</small></b>
          {product.old && <s className="old">{money(product.old)}</s>}
        </div>
        {bundles && (
          <Link href={`/bundles#${bundles[0].slug}`} className="card-bundle">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3zm-9 9l9 4.5 9-4.5M3 16.5L12 21l9-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>
            {bundles.length > 1 ? `در ${fa(bundles.length)} ست` : "در یک ست"} · تا {fa(bestPercent)}٪ ارزان‌تر
          </Link>
        )}
        <div className="dots" role="group" aria-label="رنگ‌ها">
          {product.colors.map((k, i) => (
            <button key={k} type="button" className={i === ci ? "on" : ""} style={{ "--c": COLORS[k].hex }} onClick={() => setCi(i)} aria-label={COLORS[k].name} aria-pressed={i === ci} />
          ))}
        </div>
      </div>
    </article>
  );
}
