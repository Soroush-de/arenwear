"use client";

import { useEffect, useRef, useState } from "react";
import { coverFor } from "@/lib/product-images";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button, Drawer, useOverlayState } from "@heroui/react";

import {
  ChevronLeft,
  Menu as MenuIcon,
  Search as SearchIcon,
  UserRound,
  ShoppingCart,
  X,
  Moon,
  Sun,
} from "lucide-react";

import Image from "next/image";
import Logo from "./Logo";
import ThemeToggle, { useTheme } from "./ThemeToggle";
import GarmentArt from "./GarmentArt";
import { useCart } from "./CartProvider";
import { useCustomer } from "./CustomerProvider";
import { COLORS, filterProducts, categoryLabel } from "@/lib/products";
import { fa, money } from "@/lib/format";

const NAV = [
  { href: "/shop?gender=men", label: "مردانه" },
  { href: "/shop?gender=women", label: "زنانه" },
  { href: "/shop?category=shoes", label: "کفش" },
  { href: "/shop?category=bag", label: "اکسسوری" },
  { href: "/bundles", label: "ست‌ها" },
  { href: "/shop?sale=1", label: "حراج", hot: true },
  { href: "/stores", label: "شعبه‌ها" },
];

const MENU = [{ href: "/shop", label: "همه‌ی محصولات" }, ...NAV];

function Search({ onClose }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState([]);
  const [busy, setBusy] = useState(false);
  const inp = useRef(null);

  useEffect(() => {
    inp.current?.focus();
  }, []);

  useEffect(() => {
    const t = q.trim();

    if (!t) {
      setRes([]);
      setBusy(false);
      return;
    }

    setBusy(true);

    const ctl = new AbortController();

    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/products?q=${encodeURIComponent(t)}`, {
          signal: ctl.signal,
        });

        if (!r.ok) {
          throw new Error("خطا در دریافت محصولات");
        }

        const j = await r.json();
        setRes((j.items ?? []).slice(0, 6));
      } catch (e) {
        if (e.name !== "AbortError") {
          setRes(filterProducts({ q: t }).slice(0, 6));
        }
      } finally {
        if (!ctl.signal.aborted) {
          setBusy(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(id);
      ctl.abort();
    };
  }, [q]);

  return (
    <div className="search" role="dialog" aria-modal="true" aria-label="جستجو">
      <div className="search-box">
        <input
          ref={inp}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="جستجوی محصول؛ مثلاً لگینگ، هودی، کفش…"
          aria-label="جستجو"
        />

        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="بستن جستجو"
        >
          <X size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="search-res">
        {!q.trim() && (
          <p className="muted">
            یکی از این‌ها را امتحان کن:{" "}
            <button
              type="button"
              className="chip"
              onClick={() => setQ("لگینگ")}
            >
              لگینگ
            </button>{" "}
            <button type="button" className="chip" onClick={() => setQ("هودی")}>
              هودی
            </button>{" "}
            <button type="button" className="chip" onClick={() => setQ("کفش")}>
              کفش
            </button>
          </p>
        )}

        {busy && (
          <p className="muted" role="status">
            در حال جستجو...
          </p>
        )}

        {q.trim() && !busy && res.length === 0 && (
          <p className="muted">چیزی پیدا نشد. یه کلمه‌ی کوتاه‌تر امتحان کن.</p>
        )}

        <ul>
          {res.map((p) => (
            <li key={p.id}>
              <Link href={`/product/${p.slug}`} onClick={onClose}>
                <span className={`s-art${coverFor(p, p.colors[0]) ? " has-photo" : ""}`}>
                  {coverFor(p, p.colors[0]) ? (
                    <Image src={coverFor(p, p.colors[0])} alt="" fill sizes="64px" className="photo" />
                  ) : (
                    <GarmentArt
                      type={p.category}
                      color={COLORS[p.colors[0]]?.hex}
                      label={p.name}
                    />
                  )}
                </span>

                <span className="s-txt">
                  <b>{p.name}</b>
                  <small>{categoryLabel(p.category)}</small>
                </span>

                <span className="s-price">{money(p.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MobileMenu({ state }) {
  const router = useRouter();
  const { count, openCart } = useCart();
  const { theme, toggle, ref } = useTheme();

  const go = (href) => {
    state.close();
    router.push(href);
  };

  return (
    <Drawer state={state}>
      <Drawer.Backdrop variant="blur">
        <Drawer.Content placement="left" className="menu-drawer">
          <Drawer.Dialog className="menu-dialog" aria-label="منوی موبایل">
            <Drawer.Header className="menu-head">
              <Logo />
            </Drawer.Header>

            <Drawer.CloseTrigger aria-label="بستن منو" />

            <Drawer.Body>
              <nav aria-label="منوی موبایل" className="menu-nav">
                {MENU.map((n, i) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    style={{ "--i": i }}
                    className={`menu-link${n.hot ? " hot" : ""}`}
                    onClick={() => state.close()}
                  >
                    <span>{n.label}</span>

                    <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </Drawer.Body>

            <Drawer.Footer className="menu-foot">
              <div className="menu-row">
                <Button
                  variant="secondary"
                  className="menu-act"
                  onPress={() => go("/account")}
                >
                  <UserRound size={18} aria-hidden="true" />
                  حساب من
                </Button>

                <Button
                  variant="secondary"
                  className="menu-act"
                  onPress={() => {
                    state.close();
                    openCart();
                  }}
                >
                  <ShoppingCart size={18} aria-hidden="true" />
                  سبد خرید
                  {count > 0 && <span className="pill">{fa(count)}</span>}
                </Button>
              </div>

              {/* <Button
                ref={ref}
                variant="secondary"
                fullWidth
                className="bg-red-500"
                onPress={toggle}
                aria-label={
                  theme === "dark"
                    ? "تغییر به پوسته‌ی روشن"
                    : "تغییر به پوسته‌ی تیره"
                }
              >
                {theme === "dark" ? (
                  <Sun size={20} aria-hidden="true" />
                ) : (
                  <Moon size={20} aria-hidden="true" />
                )}

                {theme === "dark" ? "پوسته‌ی روشن" : "پوسته‌ی تیره"}
              </Button> */}

              <a
                className="button button--primary button--lg button--full-width menu-call"
                href="tel:+983191090002"
                dir="ltr"
              >
                031-9109 0002
              </a>
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}

export default function Header() {
  const { count, openCart, wish } = useCart();
  const { customer, openAuth } = useCustomer();
  const path = usePathname();

  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  const menuState = useOverlayState({
    isOpen: menu,
    onOpenChange: setMenu,
  });

  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [path]);

  useEffect(() => {
    const on = menu || search;

    document.documentElement.classList.toggle("lock", on);

    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenu(false);
        setSearch(false);
      }
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lock");
    };
  }, [menu, search]);

  const home = path === "/";

  return (
    <header className={`bar${home ? " on-hero" : ""}`}>
      <button
        type="button"
        className="icon-btn menu-btn"
        onClick={() => setMenu(true)}
        aria-label="منو"
        aria-expanded={menu}
      >
        <MenuIcon size={22} strokeWidth={2} aria-hidden="true" />
      </button>

      <Link href="/" className="bar-logo" aria-label="Aren Wear، صفحه‌ی اصلی">
        <Logo />
      </Link>

      <nav className="bar-nav" aria-label="منوی اصلی">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={n.hot ? "hot" : ""}>
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="bar-tools">
        <button
          type="button"
          className="icon-btn"
          onClick={() => setSearch(true)}
          aria-label="جستجو"
        >
          <SearchIcon size={22} strokeWidth={2} aria-hidden="true" />
        </button>

        <ThemeToggle />

        {customer ? (
          <Link
            href="/account"
            className="icon-btn hide-s"
            aria-label={`حساب و علاقه‌مندی‌ها${
              wish.length ? `، ${fa(wish.length)} مورد` : ""
            }`}
          >
            <UserRound size={22} strokeWidth={2} aria-hidden="true" />

            {wish.length > 0 && <i className="dot-n" />}
          </Link>
        ) : (
          <button
            type="button"
            className="icon-btn hide-s"
            onClick={openAuth}
            aria-label="ورود یا ثبت‌نام"
          >
            <UserRound size={22} strokeWidth={2} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className="icon-btn cart-btn"
          onClick={openCart}
          aria-label={`سبد خرید، ${fa(count)} کالا`}
        >
          <ShoppingCart size={22} strokeWidth={2} aria-hidden="true" />

          {count > 0 && <span className="cart-n">{fa(count)}</span>}
        </button>
      </div>

      <MobileMenu state={menuState} />

      {search && <Search onClose={() => setSearch(false)} />}
    </header>
  );
}
