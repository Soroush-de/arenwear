"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ProductCard from "./ProductCard";
import SiteSelect from "./SiteSelect";
import { ACTIVITIES, CATEGORIES, COLORS, GENDERS } from "@/lib/products";
import { fa, money } from "@/lib/format";

const SORTS = [
  { id: "new", label: "جدیدترین" },
  { id: "best", label: "پرفروش‌ترین" },
  { id: "cheap", label: "ارزان‌ترین" },
  { id: "pricey", label: "گران‌ترین" },
];
const SIZE_ORDER = ["S", "M", "L", "XL", "XXL", "XXXL", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];

const fromParams = (sp, max) => ({
  gender: sp.get("gender") || "all",
  cats: sp.get("category") ? [sp.get("category")] : [],
  acts: sp.get("activity") ? [sp.get("activity")] : [],
  sizes: [],
  colors: [],
  max,
  sale: sp.get("sale") === "1",
  sort: sp.get("sort") || "new",
  q: sp.get("q") || "",
});

const toggle = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function Filters({ f, set, maxPrice, reset, bundleCount }) {
  return (
    <div className="filters">
      {bundleCount > 0 && (
        <Link href="/bundles" className="filter-bundles">
          <span>
            <b>ست‌ها</b>
            <small>{fa(bundleCount)} ست آماده با تخفیف</small>
          </span>
          <span aria-hidden="true">←</span>
        </Link>
      )}
      <details open>
        <summary>جنسیت</summary>
        <div className="seg" role="group" aria-label="جنسیت">
          {[{ id: "all", label: "همه" }, ...GENDERS].map((g) => (
            <button key={g.id} type="button" className={f.gender === g.id ? "on" : ""} aria-pressed={f.gender === g.id} onClick={() => set({ gender: g.id })}>{g.label}</button>
          ))}
        </div>
      </details>
      <details open>
        <summary>فعالیت</summary>
        <div className="chips">
          {ACTIVITIES.map((a) => (
            <button key={a.id} type="button" className={`chip${f.acts.includes(a.id) ? " on" : ""}`} aria-pressed={f.acts.includes(a.id)} onClick={() => set({ acts: toggle(f.acts, a.id) })}>{a.label}</button>
          ))}
        </div>
      </details>
      <details open>
        <summary>دسته‌بندی</summary>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" className={`chip${f.cats.includes(c.id) ? " on" : ""}`} aria-pressed={f.cats.includes(c.id)} onClick={() => set({ cats: toggle(f.cats, c.id) })}>{c.label}</button>
          ))}
        </div>
      </details>
      <details>
        <summary>سایز</summary>
        <div className="chips">
          {SIZE_ORDER.map((s) => (
            <button key={s} type="button" className={`chip sq${f.sizes.includes(s) ? " on" : ""}`} aria-pressed={f.sizes.includes(s)} onClick={() => set({ sizes: toggle(f.sizes, s) })}>{fa(s)}</button>
          ))}
        </div>
      </details>
      <details>
        <summary>رنگ</summary>
        <div className="swatches">
          {Object.entries(COLORS).map(([k, c]) => (
            <button key={k} type="button" className={f.colors.includes(k) ? "on" : ""} style={{ "--c": c.hex }} aria-label={c.name} aria-pressed={f.colors.includes(k)} onClick={() => set({ colors: toggle(f.colors, k) })} title={c.name} />
          ))}
        </div>
      </details>
      <details open>
        <summary>سقف قیمت: <b>{money(f.max)}</b> تومان</summary>
        <input type="range" min="250000" max={maxPrice} step="50000" value={f.max} onChange={(e) => set({ max: Number(e.target.value) })} aria-label="سقف قیمت" />
      </details>
      <label className="check">
        <input type="checkbox" checked={f.sale} onChange={(e) => set({ sale: e.target.checked })} />
        <span>فقط تخفیف‌دارها</span>
      </label>
      <button type="button" className="textlink" onClick={reset}>پاک کردن همه‌ی فیلترها</button>
    </div>
  );
}

export default function ShopClient({ products, bundleCount = 0 }) {
  const sp = useSearchParams();
  const maxPrice = useMemo(() => Math.ceil(Math.max(...products.map((p) => p.price)) / 50000) * 50000, [products]);
  const spKey = sp.toString();
  const [f, setF] = useState(() => fromParams(sp, maxPrice));
  const [sheet, setSheet] = useState(false);

  useEffect(() => { setF(fromParams(new URLSearchParams(spKey), maxPrice)); }, [spKey, maxPrice]);
  useEffect(() => {
    document.documentElement.classList.toggle("lock", sheet);
    const onKey = (e) => e.key === "Escape" && setSheet(false);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.documentElement.classList.remove("lock"); };
  }, [sheet]);

  const set = (patch) => setF((s) => ({ ...s, ...patch }));
  const reset = () => setF({ ...fromParams(new URLSearchParams(), maxPrice) });

  const list = useMemo(() => {
    const q = f.q.trim();
    let r = products.filter((p) => {
      if (q && !p.name.includes(q)) return false;
      if (f.gender !== "all" && p.gender !== f.gender && p.gender !== "unisex") return false;
      if (f.cats.length && !f.cats.includes(p.category)) return false;
      if (f.acts.length && !f.acts.some((a) => p.activity.includes(a))) return false;
      if (f.sizes.length && !f.sizes.some((s) => p.sizes.includes(s) && !p.soldOut.includes(s))) return false;
      if (f.colors.length && !f.colors.some((c) => p.colors.includes(c))) return false;
      if (p.price > f.max) return false;
      if (f.sale && !p.old) return false;
      return true;
    });
    const by = {
      new: (a, b) => b.id - a.id,
      best: (a, b) => b.reviews - a.reviews,
      cheap: (a, b) => a.price - b.price,
      pricey: (a, b) => b.price - a.price,
    }[f.sort] || ((a, b) => b.id - a.id);
    return [...r].sort(by);
  }, [products, f]);

  const active = f.gender !== "all" || f.cats.length + f.acts.length + f.sizes.length + f.colors.length > 0 || f.sale || f.max < maxPrice || f.q;
  const activeCount = (f.gender !== "all" ? 1 : 0) + f.cats.length + f.acts.length + f.sizes.length + f.colors.length + (f.sale ? 1 : 0) + (f.max < maxPrice ? 1 : 0);

  return (
    <div className="page shop">
      <header className="shop-head">
        <p className="eyebrow">{fa(products.length)} محصول</p>
        <h1>فروشگاه آرن</h1>
      </header>

      <div className="shop-bar">
        <button type="button" className="btn ghost sm filter-open" onClick={() => setSheet(true)}>
          فیلترها{activeCount > 0 && <span className="pill">{fa(activeCount)}</span>}
        </button>
        <p className="muted count" aria-live="polite">{fa(list.length)} نتیجه</p>
        <div className="sort">
          <SiteSelect label="مرتب‌سازی" value={f.sort} options={SORTS} onChange={(sort) => set({ sort })} />
        </div>
      </div>

      <div className="shop-layout">
        <aside className="side" aria-label="فیلترها">
          <Filters f={f} set={set} maxPrice={maxPrice} reset={reset} bundleCount={bundleCount} />
        </aside>

        <section aria-label="محصولات">
          {f.q && <p className="muted">نتیجه‌ی جستجو برای «{f.q}»</p>}
          {list.length === 0 ? (
            <div className="empty">
              <p>برای این ترکیب فیلتر چیزی پیدا نکردیم.</p>
              {active && <button type="button" className="btn" onClick={reset}>پاک کردن فیلترها</button>}
            </div>
          ) : (
            <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          )}
        </section>
      </div>

      <div className={`scrim${sheet ? " on" : ""}`} onClick={() => setSheet(false)} aria-hidden="true" />
      <div className={`sheet${sheet ? " on" : ""}`} role="dialog" aria-modal="true" aria-label="فیلترها" aria-hidden={!sheet} inert={!sheet ? true : undefined}>
        <div className="sheet-head">
          <h2>فیلترها</h2>
          <button type="button" className="icon-btn" onClick={() => setSheet(false)} aria-label="بستن">×</button>
        </div>
        <div className="sheet-body"><Filters f={f} set={set} maxPrice={maxPrice} reset={reset} bundleCount={bundleCount} /></div>
        <div className="sheet-foot"><button type="button" className="btn block" onClick={() => setSheet(false)}>نمایش {fa(list.length)} محصول</button></div>
      </div>
    </div>
  );
}
