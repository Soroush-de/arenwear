import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { findPublishedProduct } from "@/lib/product-store";
import { calcTotals, COUPONS } from "@/lib/pricing";
import { listBundleViews } from "@/lib/bundle-store";
import { applyBundlePricing } from "@/lib/bundles";
import { getOrderRepository } from "@/lib/order-store";

const MAX_LINES = 30;
const MAX_QUANTITY_PER_LINE = 9;
const FAKE_PAYMENT_DELAY_MS = 900;

const MOBILE_PATTERN = /^09\d{9}$/;
const POSTAL_CODE_PATTERN = /^\d{10}$/;

const failure = (message, status) => NextResponse.json({ ok: false, message }, { status });
const trimmedText = (value, maxLength) => String(value ?? "").trim().slice(0, maxLength);
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const isRecipientComplete = (customer) =>
  Boolean(customer.name) &&
  MOBILE_PATTERN.test(customer.mobile || "") &&
  Boolean(customer.address) &&
  POSTAL_CODE_PATTERN.test(customer.postal || "");

// فقط فیلدهای شناخته‌شده و کوتاه‌شده ذخیره می‌شوند، نه هر چیزی که مرورگر فرستاد.
const sanitizeCustomer = (customer) => ({
  name: trimmedText(customer.name, 60),
  mobile: trimmedText(customer.mobile, 11),
  province: trimmedText(customer.province, 40),
  city: trimmedText(customer.city, 40),
  address: trimmedText(customer.address, 300),
  postal: trimmedText(customer.postal, 10),
  note: trimmedText(customer.note, 300),
});

// قیمت از سمت سرور دوباره حساب می‌شود، نه از مرورگر؛ سایز و رنگ هم باید برای همان محصول موجود باشند.
async function toVerifiedLine(requestedItem) {
  const product = await findPublishedProduct(requestedItem?.slug);
  const isPurchasable =
    product &&
    product.sizes.includes(requestedItem.size) &&
    !product.soldOut.includes(requestedItem.size) &&
    product.colors.includes(requestedItem.colorKey);
  if (!isPurchasable) return null;

  return {
    slug: product.slug,
    size: requestedItem.size,
    colorKey: requestedItem.colorKey,
    price: product.price,
    qty: Math.max(1, Math.min(MAX_QUANTITY_PER_LINE, Number(requestedItem.qty) || 1)),
    // فقط شناسه‌ی ست از مرورگر می‌آید؛ تخفیفش را applyBundlePricing بعد از بررسی کامل‌بودن ست اعمال می‌کند.
    bundle: typeof requestedItem.bundle === "string" ? requestedItem.bundle.slice(0, 60) : undefined,
  };
}

const toOrderCode = (sequence) =>
  `AR-${String(1405000 + sequence * 37 + (Date.now() % 97)).slice(0, 7)}`;

const normalizeCouponCode = (couponCode) => {
  const code = String(couponCode ?? "").toUpperCase();
  return COUPONS[code] ? code : null;
};

export async function POST(request) {
  let body;
  try {
    body = (await request.json()) ?? {};
  } catch {
    return failure("درخواست نامعتبر است", 400);
  }

  const customer = body.customer || {};
  if (!isRecipientComplete(customer)) return failure("اطلاعات گیرنده کامل نیست", 422);

  const requestedItems = (Array.isArray(body.items) ? body.items : []).slice(0, MAX_LINES);
  const verifiedLines = (await Promise.all(requestedItems.map(toVerifiedLine))).filter(Boolean);
  const bundleBySlug = new Map((await listBundleViews()).map((view) => [view.slug, view]));
  const lines = applyBundlePricing(verifiedLines, bundleBySlug);
  if (lines.length === 0) return failure("سبد خرید خالی است", 422);

  const shippingMethod = body.shipping === "express" ? "express" : "standard";
  const couponCode = normalizeCouponCode(body.coupon);
  const totals = calcTotals(lines, couponCode, shippingMethod === "express");
  await wait(FAKE_PAYMENT_DELAY_MS);

  const repository = await getOrderRepository();
  const sequence = await repository.nextSequence();
  const createdAt = new Date().toISOString();
  const order = {
    // بخش تصادفی، شناسه را غیرقابل‌حدس می‌کند (پیگیری سفارش فقط با همین شناسه است).
    id: `o${Date.now().toString(36)}${sequence}${randomBytes(6).toString("hex")}`,
    code: toOrderCode(sequence),
    createdAt,
    status: "registered",
    shippingMethod,
    couponCode,
    totals,
    items: lines,
    customer: sanitizeCustomer(customer),
    history: [{ status: "registered", at: createdAt, by: "مشتری" }],
  };
  await repository.save(order);

  // به مرورگر فقط خلاصه‌ی سفارش برمی‌گردد؛ همان شکلی که قبلاً بود.
  const { id, code, status } = order;
  return NextResponse.json({ ok: true, order: { id, code, createdAt, status, totals } });
}
