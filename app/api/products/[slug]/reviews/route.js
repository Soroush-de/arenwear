import { NextResponse } from "next/server";
import { findPublishedProduct } from "@/lib/product-store";
import { validateCustomer } from "@/lib/customer";
import { toEn } from "@/lib/format";
import { validateReview } from "@/lib/reviews";

// ذخیره‌ی موقت در حافظه‌ی سرور (مثل سفارش‌ها)؛ با دیتابیس عوض شود.
const reviewsBySlug = (globalThis.__arenReviews = globalThis.__arenReviews || new Map());
// هر موبایل برای هر محصول یک نظر؛ موبایل فقط اینجا نگه داشته می‌شود و هیچ‌وقت برنمی‌گردد.
const reviewers = (globalThis.__arenReviewers = globalThis.__arenReviewers || new Set());
const MAX_REVIEWS_PER_PRODUCT = 200;

const fail = (message, status) => NextResponse.json({ ok: false, message }, { status });

export async function GET(_req, { params }) {
  const { slug } = await params;
  if (!(await findPublishedProduct(slug))) return fail("محصول پیدا نشد", 404);
  return NextResponse.json({ ok: true, items: reviewsBySlug.get(slug) || [] });
}

export async function POST(req, { params }) {
  const { slug } = await params;
  if (!(await findPublishedProduct(slug))) return fail("محصول پیدا نشد", 404);

  let body;
  try {
    body = (await req.json()) ?? {};
  } catch {
    return fail("درخواست نامعتبر است", 400);
  }

  const customer = {
    name: String(body.customer?.name ?? ""),
    mobile: String(body.customer?.mobile ?? ""),
  };
  const review = { rating: Number(body.rating), text: String(body.text || "") };
  const errors = { ...validateCustomer(customer), ...validateReview(review) };
  if (Object.keys(errors).length > 0) return fail(Object.values(errors)[0], 422);

  const reviewerKey = `${slug}:${toEn(customer.mobile.trim())}`;
  if (reviewers.has(reviewerKey)) return fail("برای این محصول قبلاً نظر ثبت کرده‌ای", 409);
  reviewers.add(reviewerKey);

  const item = {
    id: `r${Date.now().toString(36)}${(reviewsBySlug.get(slug) || []).length}`,
    name: customer.name.trim(),
    rating: review.rating,
    text: review.text.trim(),
    createdAt: new Date().toISOString(),
  };
  reviewsBySlug.set(slug, [item, ...(reviewsBySlug.get(slug) || [])].slice(0, MAX_REVIEWS_PER_PRODUCT));
  return NextResponse.json({ ok: true, item });
}
