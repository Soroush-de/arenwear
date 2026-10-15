import { NextResponse } from "next/server";
import { COUPONS } from "@/lib/pricing";

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const code = String(body.code || "").trim().toUpperCase();
  const c = COUPONS[code];
  await new Promise((r) => setTimeout(r, 350));
  if (!c) return NextResponse.json({ ok: false, message: "این کد تخفیف معتبر نیست" }, { status: 404 });
  return NextResponse.json({ ok: true, code, percent: c.percent, label: c.label });
}
