// ویرایش گروهی محصول‌ها. تابع‌های خالص: هم پیش‌نمایش پنل و هم server action از همین استفاده می‌کنند،
// پس عددی که کارمند در پیش‌نمایش می‌بیند دقیقاً همان است که ذخیره می‌شود (و سرور به عدد مرورگر اعتماد نمی‌کند).
import { MAX_PRICE, MIN_PRICE } from "./price-limits";

export const BULK_KINDS = ["publish", "hide", "discount", "clear-discount", "adjust"];
export const BULK_LIMITS = { maxProducts: 500, minPercent: 1, maxPercent: 90 };
const ROUND_TO = 1_000;

const roundPrice = (value) => Math.round(value / ROUND_TO) * ROUND_TO;

/** ورودی نامطمئن (از مرورگر) ← عملیات تمیز، یا { error }. */
export function parseBulkOperation(input) {
  const kind = input?.kind;
  if (!BULK_KINDS.includes(kind)) return { error: "نوع ویرایش نامعتبر است." };

  if (kind === "discount") {
    const percent = Number(input.percent);
    if (!Number.isInteger(percent) || percent < BULK_LIMITS.minPercent || percent > BULK_LIMITS.maxPercent) {
      return { error: `درصد تخفیف باید عدد صحیح بین ${BULK_LIMITS.minPercent} و ${BULK_LIMITS.maxPercent} باشد.` };
    }
    return { operation: { kind, percent } };
  }
  if (kind === "adjust") {
    const amount = Number(input.amount);
    if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > MAX_PRICE) {
      return { error: "مبلغ را به عدد صحیح و غیر از صفر وارد کن." };
    }
    return { operation: { kind, amount } };
  }
  return { operation: { kind } };
}

/**
 * یک عملیات را روی یک محصول اعمال می‌کند.
 * نتیجه: { status: "changed", next } | { status: "same" } (از قبل همین حالت بود) | { status: "skipped", reason }
 * - تخفیف درصدی از «قیمت اصلی» حساب می‌شود (old اگر هست، وگرنه قیمت فعلی)؛ پس دوبار زدنش تخفیف روی تخفیف نمی‌شود.
 * - تغییر مبلغ ثابت قیمت و قیمت قبلی را هر دو جابه‌جا می‌کند تا مقدار تخفیف همان بماند.
 */
export function applyBulkOperation(product, operation) {
  switch (operation.kind) {
    case "publish":
      return product.isPublished ? { status: "same" } : { status: "changed", next: { ...product, isPublished: true } };
    case "hide":
      return product.isPublished ? { status: "changed", next: { ...product, isPublished: false } } : { status: "same" };

    case "discount": {
      const base = product.old ?? product.price;
      const price = roundPrice((base * (100 - operation.percent)) / 100);
      if (price < MIN_PRICE) return { status: "skipped", reason: "قیمت بعد از تخفیف خیلی کم می‌شود" };
      if (price >= base) return { status: "skipped", reason: "تخفیف روی این قیمت اثری ندارد" };
      if (price === product.price && base === product.old) return { status: "same" };
      return { status: "changed", next: { ...product, price, old: base } };
    }

    case "clear-discount":
      return product.old == null ? { status: "same" } : { status: "changed", next: { ...product, price: product.old, old: null } };

    case "adjust": {
      const price = product.price + operation.amount;
      const old = product.old == null ? null : product.old + operation.amount;
      if (price < MIN_PRICE) return { status: "skipped", reason: "قیمت از حداقل کمتر می‌شود" };
      if (price > MAX_PRICE || (old !== null && old > MAX_PRICE)) return { status: "skipped", reason: "قیمت از سقف بیشتر می‌شود" };
      return { status: "changed", next: { ...product, price, old } };
    }
    default:
      return { status: "skipped", reason: "نوع ویرایش نامعتبر" };
  }
}

/** پیش‌نمایش روی لیست محصول‌ها: شمارش‌ها و چند نمونه‌ی قبل/بعد. */
export function previewBulk(products, operation) {
  const outcomes = products.map((product) => ({ product, result: applyBulkOperation(product, operation) }));
  return {
    changed: outcomes.filter(({ result }) => result.status === "changed"),
    same: outcomes.filter(({ result }) => result.status === "same").length,
    skipped: outcomes.filter(({ result }) => result.status === "skipped"),
  };
}
