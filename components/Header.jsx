"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import GarmentArt from "./GarmentArt";
import { useCart } from "./CartProvider";
import { COLORS, filterProducts, categoryLabel } from "@/lib/products";
import { fa, money } from "@/lib/format";

const NAV = [
  { href: "/shop?gender=men", label: "مردانه" },
  { href: "/shop?gender=women", label: "زنانه" },
  { href: "/shop?category=shoes", label: "کفش" },
  { href: "/shop?category=bag", label: "اکسسوری" },
  { href: "/shop?sale=1", label: "حراج", hot: true },
  { href: "/stores", label: "شعبه‌ها" },
];

function Search({ onClose }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  const [busy, setBusy] = useState(false);
  const inp = useRef(null);

  useEffect(() => { inp.current?.focus(); }, []);
  useEffect(() => {
    const t = q.trim();
    if (!t) { setRes([]); return; }
    setBusy(true);
    const ctl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/products?q=${encodeURIComponent(t)}`, { signal: ctl.signal });
        const j = await r.json();
        setRes(j.items.slice(0, 6));
      } catch (e) {
        if (e.name !== "AbortError") setRes(filterProducts({ q: t }).slice(0, 6));
      } finally { setBusy(false); }
    }, 220);
    return () => { clearTimeout(id); ctl.abort(); };
  }, [q]);

  return (
    <div className="search" role="dialog" aria-modal="true" aria-label="جستجو">
      <div className="search-box">
        <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی محصول؛ مثلاً لگینگ، هودی، کفش…" aria-label="جستجو" />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="بستن جستجو">×</button>
      </div>
      <div className="search-res">
        {!q.trim() && <p className="muted">یکی از این‌ها را امتحان کن: <button type="button" className="chip" onClick={() => setQ("لگینگ")}>لگینگ</button> <button type="button" className="chip" onClick={() => setQ("هودی")}>هودی</button> <button type="button" className="chip" onClick={() => setQ("کفش")}>کفش</button></p>}
        {q.trim() && !busy && res.length === 0 && <p className="muted">چیزی پیدا نشد. یه کلمه‌ی کوتاه‌تر امتحان کن.</p>}
        <ul>
          {res.map((p) => (
            <li key={p.id}>
              <Link href={`/product/${p.slug}`} onClick={onClose}>
                <span className="s-art"><GarmentArt type={p.category} color={COLORS[p.colors[0]].hex} label={p.name} /></span>
                <span className="s-txt"><b>{p.name}</b><small>{categoryLabel(p.category)}</small></span>
                <span className="s-price">{money(p.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Header() {
  const { count, openCart, wish } = useCart();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => { setMenu(false); setSearch(false); }, [path]);
  useEffect(() => {
    const on = menu || search;
    document.documentElement.classList.toggle("lock", on);
    const onKey = (e) => { if (e.key === "Escape") { setMenu(false); setSearch(false); } };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.documentElement.classList.remove("lock"); };
  }, [menu, search]);

  const home = path === "/";

  return (
    <header className={`bar${home ? " on-hero" : ""}`}>
      <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label="منو" aria-expanded={menu}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
      </button>
      <Link href="/" className="bar-logo" aria-label="Aren Wear، صفحه‌ی اصلی"><Logo /></Link>
      <nav className="bar-nav" aria-label="منوی اصلی">
        {NAV.map((n) => <Link key={n.href} href={n.href} className={n.hot ? "hot" : ""}>{n.label}</Link>)}
      </nav>
      <div className="bar-tools">
        <button type="button" className="icon-btn" onClick={() => setSearch(true)} aria-label="جستجو">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" fill="none" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <Link href="/account" className="icon-btn hide-s" aria-label={`حساب و علاقه‌مندی‌ها${wish.length ? `، ${fa(wish.length)} مورد` : ""}`}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" fill="none" /><path d="M4 21c1-4.5 4-6 8-6s7 1.500 8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
          {wish.length > 0 && <i className="dot-n" />}
        </Link>
        <button type="button" className="icon-btn cart-btn" onClick={openCart} aria-label={`سبد خرید، ${fa(count)} کالا`}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 4h2.5l2.2 11h10.3l2-8H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx="9.500" cy="19.500" r="1.600" fill="currentColor" /><circle cx="17" cy="19.500" r="1.600" fill="currentColor" /></svg>
          {count > 0 && <span className="cart-n">{fa(count)}</span>}
        </button>
      </div>

      <div className={`menu${menu ? " on" : ""}`} aria-hidden={!menu} inert={!menu ? true : undefined}>
        <div className="menu-top">
          <Logo />
          <button type="button" className="icon-btn" onClick={() => setMenu(false)} aria-label="بستن منو">×</button>
        </div>
        <nav aria-label="منوی موبایل" style={{background : "black"}}>
          {[{ href: "/shop", label: "همه‌ی محصولات" }, ...NAV, { href: "/account", label: "حساب من" }, { href: "/cart", label: "سبد خرید" }].map((n, i) => (
            <Link key={n.href} href={n.href} style={{ "--i": i }} className={n.hot ? "hot" : ""} onClick={() => setMenu(false)}>{n.label}</Link>
          ))}
        </nav>
        <a className="menu-phone" href="tel:+983191090002" dir="ltr">031-9109 0002</a>
      </div>
      {search && <Search onClose={() => setSearch(false)} />}
    </header>
  );
}
