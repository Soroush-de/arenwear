import { NextResponse } from "next/server";
import { getProduct } from "@/lib/products";
import { calcTotals } from "@/lib/pricing";

const store = (globalThis.__arenOrders = globalThis.__arenOrders || []);

export async function POST(req) {
  let b;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "درخواست نامعتبر است" },
      { status: 400 },
    );
  }
  const c = b.customer || {};
  if (
    !c.name ||
    !/^09\d{9}$/.test(c.mobile || "") ||
    !c.address ||
    !/^\d{10}$/.test(c.postal || "")
  ) {
    return NextResponse.json(
      { ok: false, message: "اطلاعات گیرنده کامل نیست" },
      { status: 422 },
    );
  }
  // قیمت را از سمت سرور دوباره حساب می‌کنیم، نه از مرورگر.
  const items = (Array.isArray(b.items) ? b.items : [])
    .map((i) => {
      const p = getProduct(i.slug);
      return p
        ? {
            ...i,
            price: p.price,
            qty: Math.max(1, Math.min(9, Number(i.qty) || 1)),
          }
        : null;
    })
    .filter(Boolean);
  if (items.length === 0)
    return NextResponse.json(
      { ok: false, message: "سبد خرید خالی است" },
      { status: 422 },
    );

  const totals = calcTotals(items, b.coupon, b.shipping === "express");
  await new Promise((r) => setTimeout(r, 900));

  const seq = store.length + 1;
  const id = `o${Date.now().toString(36)}${seq}`;
  const code = `AR-${String(1405000 + seq * 37 + (Date.now() % 97)).slice(0, 7)}`;
  const order = {
    id,
    code,
    createdAt: new Date().toISOString(),
    status: "registered",
    totals,
  };
  store.unshift({ ...order, items, customer: c });
  return NextResponse.json({ ok: true, order });
}
