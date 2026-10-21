import { NextResponse } from "next/server";
import { findPublishedProduct } from "@/lib/product-store";

export async function GET(_req, { params }) {
  const { slug } = await params;
  const p = await findPublishedProduct(slug);
  if (!p) return NextResponse.json({ ok: false, message: "محصول پیدا نشد" }, { status: 404 });
  return NextResponse.json({ ok: true, item: p });
}
