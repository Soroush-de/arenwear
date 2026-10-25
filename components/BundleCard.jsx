"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import GarmentArt from "./GarmentArt";
import { useCart } from "./CartProvider";
import { COLORS, categoryLabel } from "@/lib/products";
import { validPhoto } from "@/lib/product-images";
import { fa, money, toman } from "@/lib/format";

/** تصویر کوچک یک قلم ست: عکس اگر باشد، وگرنه گرافیک SVG. */
function ItemArt({ item, colorKey, colorHex }) {
  const photo = validPhoto(item.covers?.[colorKey] ?? item.image);
  return (
    <span className={`bundle-art${photo ? " has-photo" : ""}`}>
      {photo ? <Image src={photo} alt="" fill sizes="96px" className="photo" /> : <GarmentArt type={item.category} color={colorHex} label={item.name} />}
    </span>
  );
}

const firstFreeSize = (item) => (item.sizes.length === 1 && !item.soldOut.includes(item.sizes[0]) ? item.sizes[0] : "");

/** یک ست کامل با انتخاب سایز و رنگ هر قلم و یک دکمه‌ی «افزودن ست به سبد». */
export default function BundleCard({ bundle }) {
  const { addBundle, notify } = useCart();
  const [colors, setColors] = useState(() => bundle.items.map((item) => item.colors[0]));
  const [sizes, setSizes] = useState(() => bundle.items.map(firstFreeSize));
  const [showErrors, setShowErrors] = useState(false);

  const missing = sizes.filter((size) => !size).length;
  const setAt = (list, index, value) => list.map((entry, i) => (i === index ? value : entry));

  const submit = () => {
    if (!bundle.inStock) return;
    if (missing > 0) {
      setShowErrors(true);
      notify("برای همه‌ی قلم‌های ست سایز انتخاب کن");
      return;
    }
    const picks = bundle.items.map((item, i) => ({ slug: item.slug, size: sizes[i], color: { key: colors[i], ...COLORS[colors[i]] } }));
    addBundle(bundle, picks);
    setShowErrors(false);
  };

  return (
    <article className="bundle" id={bundle.slug} aria-labelledby={`${bundle.slug}-t`}>
      <header className="bundle-head">
        <div>
          <p className="eyebrow">{fa(bundle.items.length)} محصول در یک ست</p>
          <h2 id={`${bundle.slug}-t`}>{bundle.name}</h2>
          {bundle.tagline && <p className="muted">{bundle.tagline}</p>}
        </div>
        <span className="bundle-save" aria-label={`${fa(bundle.percent)} درصد تخفیف`}>
          <b>{fa(bundle.percent)}٪</b>
          <small>تخفیف ست</small>
        </span>
      </header>

      <ul className="bundle-items">
        {bundle.items.map((item, i) => {
          const colorKey = colors[i];
          const lacksSize = showErrors && !sizes[i];
          return (
            <li key={item.slug} className={`bundle-item${lacksSize ? " bad" : ""}`}>
              <Link href={`/product/${item.slug}`} className="bundle-link" aria-label={item.name}>
                <ItemArt item={item} colorKey={colorKey} colorHex={COLORS[colorKey].hex} />
              </Link>
              <div className="bundle-body">
                <p className="card-cat">{categoryLabel(item.category)}</p>
                <Link href={`/product/${item.slug}`} className="bundle-name">{item.name}</Link>
                <div className="price-row">
                  <b className="price">{money(item.salePrice)} <small>تومان</small></b>
                  <s className="old">{money(item.price)}</s>
                </div>
                <div className="dots" role="group" aria-label={`رنگ ${item.name}`}>
                  {item.colors.map((key) => (
                    <button key={key} type="button" className={key === colorKey ? "on" : ""} style={{ "--c": COLORS[key].hex }} aria-label={COLORS[key].name} aria-pressed={key === colorKey} onClick={() => setColors((list) => setAt(list, i, key))} />
                  ))}
                </div>
                {item.sizes.length > 1 && (
                  <div className="sizes" role="group" aria-label={`سایز ${item.name}`}>
                    {item.sizes.map((size) => (
                      <button key={size} type="button" disabled={item.soldOut.includes(size)} className={sizes[i] === size ? "on" : ""} aria-pressed={sizes[i] === size} onClick={() => setSizes((list) => setAt(list, i, size))}>
                        {fa(size)}
                      </button>
                    ))}
                  </div>
                )}
                {lacksSize && <p className="bundle-warn" role="alert">سایز را انتخاب کن</p>}
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="bundle-foot">
        <div className="bundle-sum">
          <small className="muted">قیمت کل ست</small>
          <p className="price-row big">
            <b className="price">{money(bundle.total)} <small>تومان</small></b>
            <s className="old">{money(bundle.listTotal)}</s>
          </p>
          <p className="bundle-gain">{toman(bundle.saving)} صرفه‌جویی</p>
        </div>
        <button type="button" className="btn grow" onClick={submit} disabled={!bundle.inStock}>
          {bundle.inStock ? "افزودن ست به سبد" : "موقتاً ناموجود"}
        </button>
      </footer>
    </article>
  );
}
