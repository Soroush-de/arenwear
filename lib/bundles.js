// منطق ست (باندل). بدون وابستگی به سرور؛ هم سایت، هم API سفارش و هم پنل از همین استفاده می‌کنند.
// ست = چند محصول از فروشگاه + یک درصد تخفیف. قیمت ست از قیمت لحظه‌ی محصول‌ها حساب می‌شود،
// پس با عوض‌شدن قیمت یک محصول در پنل، قیمت ست هم خودکار درست می‌ماند.

import { coverFor } from "./product-images";

export const BUNDLE_LIMITS = { minItems: 2, maxItems: 4, minDiscount: 3, maxDiscount: 40 };
const ROUND_TO = 1000;

/** قیمت یک قلم داخل ست؛ به هزار تومان گرد می‌شود و هیچ‌وقت از قیمت اصلی بیشتر نمی‌شود. */
export const bundleItemPrice = (price, discount) =>
  Math.min(price, Math.max(ROUND_TO, Math.round((price * (100 - discount)) / 100 / ROUND_TO) * ROUND_TO));

// ست‌های اولیه‌ی نمایشی. فقط وقتی انبار خالی است یک‌بار ذخیره می‌شوند و بعد از پنل مدیریت می‌شوند.
export const seedBundles = [
  { id: 1, slug: "run-set-men", name: "ست دویدن مردانه", tagline: "از کفش تا جوراب؛ همه‌چیز برای صبح‌های دویدن.", items: ["zoom-run-men", "sprint-short-men", "flex-tee-men", "grip-sock"], discount: 12, isPublished: true },
  { id: 2, slug: "gym-set-men", name: "ست باشگاه مردانه", tagline: "تی‌شرت، لگینگ و کیف؛ یک‌جا آماده‌ی تمرین.", items: ["lift-tee-men", "grip-tight-men", "duffel-35"], discount: 10, isPublished: true },
  { id: 3, slug: "yoga-set-women", name: "ست یوگا و پیلاتس", tagline: "نرم، بدون درز و راحت برای هر حرکت.", items: ["flow-bra-women", "seamless-legging-women", "lap-sock"], discount: 15, isPublished: true },
  { id: 4, slug: "run-set-women", name: "ست دویدن زنانه", tagline: "سبک و خنک؛ از کلاه تا کفش.", items: ["air-tee-women", "breeze-short-women", "glide-run-women", "aren-cap"], discount: 12, isPublished: true },
  { id: 5, slug: "daily-set-men", name: "ست روزمره مردانه", tagline: "هودی، تی‌شرت و اسنیکر برای بیرون رفتن.", items: ["storm-hoodie-men", "raglan-tee-men", "daily-sneaker"], discount: 8, isPublished: true },
];

const itemSlugOf = (item) => (typeof item === "string" ? item : item.slug);

/**
 * نمای آماده‌ی نمایش یک ست. اگر یکی از محصول‌ها منتشر نشده باشد یا ست صرفه‌ای نداشته باشد، null برمی‌گردد
 * و ست در سایت دیده نمی‌شود (مشتری هیچ‌وقت ست خراب نمی‌بیند).
 */
export function buildBundleView(bundle, productBySlug) {
  const products = bundle.items.map((slug) => productBySlug.get(slug));
  if (products.length < BUNDLE_LIMITS.minItems || products.some((product) => !product)) return null;

  const items = products.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    colors: product.colors,
    sizes: product.sizes,
    soldOut: product.soldOut,
    // عکس اصلی هر رنگ؛ کارت ست با عوض‌شدن رنگ هر قلم، عکسش را عوض می‌کند.
    covers: Object.fromEntries(product.colors.map((key) => [key, coverFor(product, key)])),
    image: coverFor(product, product.colors[0]),
    price: product.price,
    salePrice: bundleItemPrice(product.price, bundle.discount),
  }));
  const listTotal = items.reduce((sum, item) => sum + item.price, 0);
  const total = items.reduce((sum, item) => sum + item.salePrice, 0);
  const saving = listTotal - total;
  if (saving <= 0) return null;

  return {
    slug: bundle.slug,
    name: bundle.name,
    tagline: bundle.tagline ?? "",
    discount: bundle.discount,
    items,
    listTotal,
    total,
    saving,
    percent: Math.round((saving / listTotal) * 100),
    inStock: items.every((item) => item.sizes.some((size) => !item.soldOut.includes(size))),
  };
}

/** ست‌هایی که یک محصول در آن‌هاست (برای صفحه‌ی محصول). */
export const bundlesContaining = (views, productSlug) => views.filter((view) => view.items.some((item) => item.slug === productSlug));

/** نقشه‌ی سبک «محصول ← ست‌ها» برای نشان روی کارت محصول. */
export function buildBundleIndex(views) {
  const index = {};
  views.forEach((view) => {
    view.items.forEach((item) => {
      (index[item.slug] ??= []).push({ slug: view.slug, name: view.name, percent: view.percent });
    });
  });
  return index;
}

/**
 * قیمت ست سمت سرور. مرورگر فقط می‌گوید «این ردیف از ست X است»؛ تخفیف فقط وقتی اعمال می‌شود که
 * ست کامل باشد (هر قلم ست، دقیقاً به همان تعداد بقیه). وگرنه ردیف‌ها با قیمت عادی حساب می‌شوند.
 * lines: ردیف‌های تاییدشده‌ی سفارش با قیمت اصلی و فیلد اختیاری bundle (slug ست).
 */
export function applyBundlePricing(lines, bundleBySlug) {
  const result = lines.map(({ bundle, ...line }) => line);
  const groups = new Map();
  lines.forEach((line, index) => {
    if (typeof line.bundle === "string" && line.bundle) groups.set(line.bundle, [...(groups.get(line.bundle) ?? []), index]);
  });

  groups.forEach((indexes, bundleSlug) => {
    const bundle = bundleBySlug.get(bundleSlug);
    if (!bundle) return;
    const required = bundle.items.map(itemSlugOf);
    const qtyBySlug = new Map();
    indexes.forEach((i) => qtyBySlug.set(lines[i].slug, (qtyBySlug.get(lines[i].slug) ?? 0) + lines[i].qty));

    const sets = qtyBySlug.get(required[0]);
    const isComplete = qtyBySlug.size === required.length && required.every((slug) => qtyBySlug.get(slug) === sets);
    if (!isComplete) return;

    indexes.forEach((i) => {
      result[i] = { ...result[i], price: bundleItemPrice(lines[i].price, bundle.discount), bundle: bundleSlug };
    });
  });
  return result;
}
