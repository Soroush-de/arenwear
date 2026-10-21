import { NextResponse } from "next/server";
import { getOrderRepository } from "@/lib/order-store";

const MAX_IDS = 20;
const ORDER_ID_PATTERN = /^[a-z0-9]{6,40}$/;

/**
 * وضعیت زنده‌ی سفارش برای مشتری. فقط وضعیت و کد رهگیری برمی‌گردد (بدون نام، آدرس یا موبایل)،
 * و دسترسی فقط با شناسه‌ی غیرقابل‌حدس سفارش است.
 * ورودی: { ids: [...] } ← خروجی: { orders: { [id]: { status, trackingCode, updatedAt } } }
 */
export async function POST(request) {
  let body;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return NextResponse.json({ ok: false, message: "درخواست نامعتبر است" }, { status: 400 });
  }

  const ids = [...new Set((Array.isArray(body.ids) ? body.ids : []).map(String))].filter((id) => ORDER_ID_PATTERN.test(id)).slice(0, MAX_IDS);
  const repository = await getOrderRepository();
  const found = await Promise.all(ids.map((id) => repository.findById(id)));

  const orders = {};
  found.forEach((order) => {
    if (!order) return;
    orders[order.id] = {
      status: order.status,
      trackingCode: order.tracking?.code ?? null,
      updatedAt: order.history?.at(-1)?.at ?? order.createdAt,
    };
  });

  return NextResponse.json({ ok: true, orders }, { headers: { "Cache-Control": "no-store" } });
}
