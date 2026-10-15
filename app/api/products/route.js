import { NextResponse } from "next/server";
import { filterProducts } from "@/lib/products";

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const items = filterProducts({
    q: sp.get("q") || "",
    gender: sp.get("gender") || "all",
    category: sp.get("category") || "",
    activity: sp.get("activity") || "",
    sale: sp.get("sale") === "1",
  });
  return NextResponse.json({ ok: true, count: items.length, items });
}
