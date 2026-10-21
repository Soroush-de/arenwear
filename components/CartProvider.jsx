"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { calcTotals } from "@/lib/pricing";

const CartCtx = createContext(null);
const KEY = "aren-cart-v1";

const init = { items: [], wish: [], coupon: "", open: false, ready: false, toast: "" };

function reducer(s, a) {
  switch (a.type) {
    case "load":
      return { ...s, ...a.data, ready: true };
    case "add": {
      const i = s.items.findIndex((x) => x.key === a.item.key);
      const items = i >= 0 ? s.items.map((x, k) => (k === i ? { ...x, qty: Math.min(9, x.qty + a.item.qty) } : x)) : [...s.items, a.item];
      return { ...s, items, open: true };
    }
    case "qty":
      return { ...s, items: s.items.map((x) => (x.key === a.key ? { ...x, qty: Math.max(1, Math.min(9, a.qty)) } : x)) };
    case "remove":
      return { ...s, items: s.items.filter((x) => x.key !== a.key) };
    case "clear":
      return { ...s, items: [], coupon: "" };
    case "coupon":
      return { ...s, coupon: a.code };
    case "wish":
      return { ...s, wish: s.wish.includes(a.id) ? s.wish.filter((x) => x !== a.id) : [...s.wish, a.id] };
    case "open":
      return { ...s, open: a.open };
    case "toast":
      return { ...s, toast: a.text };
    default:
      return s;
  }
}

export function CartProvider({ children }) {
  const [s, dispatch] = useReducer(reducer, init);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const data = raw ? JSON.parse(raw) : {};
      dispatch({ type: "load", data: { items: data.items || [], wish: data.wish || [], coupon: data.coupon || "" } });
    } catch {
      dispatch({ type: "load", data: {} });
    }
  }, []);

  useEffect(() => {
    if (!s.ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ items: s.items, wish: s.wish, coupon: s.coupon }));
    } catch {}
  }, [s.items, s.wish, s.coupon, s.ready]);

  useEffect(() => {
    if (!s.toast) return;
    const t = setTimeout(() => dispatch({ type: "toast", text: "" }), 2400);
    return () => clearTimeout(t);
  }, [s.toast]);

  const add = useCallback((product, { size, color, qty = 1 }) => {
    dispatch({
      type: "add",
      item: { key: `${product.id}-${size}-${color.key}`, id: product.id, slug: product.slug, name: product.name, category: product.category, colorKey: color.key, colorName: color.name, colorHex: color.hex, size, price: product.price, image: product.images?.[0] ?? null, qty },
    });
  }, []);

  const api = useMemo(() => {
    const totals = calcTotals(s.items, s.coupon);
    return {
      ...s,
      ...totals,
      count: s.items.reduce((n, i) => n + i.qty, 0),
      add,
      setQty: (key, qty) => dispatch({ type: "qty", key, qty }),
      remove: (key) => dispatch({ type: "remove", key }),
      clear: () => dispatch({ type: "clear" }),
      setCoupon: (code) => dispatch({ type: "coupon", code }),
      toggleWish: (id) => dispatch({ type: "wish", id }),
      openCart: () => dispatch({ type: "open", open: true }),
      closeCart: () => dispatch({ type: "open", open: false }),
      notify: (text) => dispatch({ type: "toast", text }),
    };
  }, [s, add]);

  return <CartCtx.Provider value={api}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
