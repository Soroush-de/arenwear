// سفارش‌های نمایشی برای دیدن پنل با دیتای پر. با PANEL_DEMO_DATA=1 فقط وقتی انبار خالی است ساخته می‌شود.
import { products } from "@/lib/products";
import { calcTotals, COUPONS } from "@/lib/pricing";
import { ORDER_STATUS_IDS } from "./order-status";

const DEMO_ORDER_COUNT = 86;
const DAYS_OF_HISTORY = 45;
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const DEMO_STAFF_NAME = "سارا احمدی";

const FIRST_NAMES = ["علی", "محمد", "رضا", "امیر", "حسین", "مهدی", "سارا", "مریم", "زهرا", "فاطمه", "نگار", "الهام", "نیلوفر", "پارسا", "آرین", "کیان", "ستایش", "هلیا", "بهار", "یاسمن"];
const LAST_NAMES = ["احمدی", "رحیمی", "کریمی", "موسوی", "حسینی", "صادقی", "نوری", "جعفری", "اکبری", "محمدی", "رضایی", "سلطانی", "فرهادی", "قاسمی", "شریفی", "عباسی"];
const STREETS = ["چهارباغ بالا", "خیابان مشتاق", "خیابان نظر", "بلوار کشاورز", "خیابان آمادگاه", "خیابان شیخ صدوق", "بلوار دانشگاه", "خیابان هزارجریب"];

const LOCATIONS = [
  { province: "اصفهان", city: "اصفهان", weight: 8 },
  { province: "اصفهان", city: "نجف‌آباد", weight: 2 },
  { province: "اصفهان", city: "شاهین‌شهر", weight: 2 },
  { province: "اصفهان", city: "کاشان", weight: 2 },
  { province: "اصفهان", city: "خمینی‌شهر", weight: 1 },
  { province: "تهران", city: "تهران", weight: 3 },
  { province: "فارس", city: "شیراز", weight: 1 },
  { province: "یزد", city: "یزد", weight: 1 },
  { province: "خراسان رضوی", city: "مشهد", weight: 1 },
];

// تولید عدد شبه‌تصادفی ثابت: هر بار اجرا دقیقاً همان سفارش‌ها (قابل پیش‌بینی برای ارائه) ساخته می‌شود.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const pickOne = (random, list) => list[Math.floor(random() * list.length)];

function pickWeighted(random, entries) {
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
  let threshold = random() * totalWeight;
  return entries.find((entry) => (threshold -= entry.weight) < 0) ?? entries[0];
}

// سفارش‌های تازه بیشتر «ثبت‌شده/در حال آماده‌سازی» هستند و قدیمی‌ها بیشتر «تحویل‌شده».
const STATUS_ODDS_BY_AGE = [
  { maxAgeInDays: 2, odds: [["registered", 0.5], ["processing", 0.8], ["shipped", 0.95]] },
  { maxAgeInDays: 8, odds: [["processing", 0.15], ["shipped", 0.6], ["delivered", 1]] },
  { maxAgeInDays: Infinity, odds: [["shipped", 0.06], ["delivered", 1]] },
];
const CANCELLED_ODDS = 0.07;

function pickStatus(random, ageInDays) {
  if (random() < CANCELLED_ODDS) return "cancelled";
  const roll = random();
  const { odds } = STATUS_ODDS_BY_AGE.find((band) => ageInDays < band.maxAgeInDays);
  return (odds.find(([, threshold]) => roll < threshold) ?? odds.at(-1))[0];
}

function buildLines(random) {
  const lineCount = 1 + Math.floor(random() * 3);
  return Array.from({ length: lineCount }, () => {
    const product = pickOne(random, products);
    const availableSizes = product.sizes.filter((size) => !product.soldOut.includes(size));
    return {
      slug: product.slug,
      size: pickOne(random, availableSizes),
      colorKey: pickOne(random, product.colors),
      price: product.price,
      qty: 1 + Math.floor(random() * 2),
    };
  });
}

function buildHistory(status, createdAtMs) {
  const reachedStatuses = status === "cancelled" ? ["registered", "cancelled"] : ORDER_STATUS_IDS.slice(0, ORDER_STATUS_IDS.indexOf(status) + 1);
  return reachedStatuses.map((statusId, index) => ({
    status: statusId,
    at: new Date(createdAtMs + index * 9 * HOUR_MS).toISOString(),
    by: index === 0 ? "مشتری" : DEMO_STAFF_NAME,
  }));
}

export function buildDemoOrders(now = Date.now()) {
  const random = createRandom(1405);

  return Array.from({ length: DEMO_ORDER_COUNT }, (_, index) => {
    // توان ۱٫۶ سفارش‌ها را به سمت امروز متراکم می‌کند؛ مثل فروشگاهی که این روزها شلوغ‌تر است.
    const ageInDays = (index / DEMO_ORDER_COUNT) ** 1.6 * DAYS_OF_HISTORY + random() * 0.4;
    const createdAtMs = now - ageInDays * DAY_MS;
    const status = pickStatus(random, ageInDays);
    const lines = buildLines(random);
    const shippingMethod = random() < 0.25 ? "express" : "standard";
    const couponCode = random() < 0.3 ? pickOne(random, Object.keys(COUPONS)) : null;
    const location = pickWeighted(random, LOCATIONS);

    return {
      id: `demo-${index + 1}`,
      code: `AR-${1405600 - index * 7}`,
      createdAt: new Date(createdAtMs).toISOString(),
      status,
      shippingMethod,
      couponCode,
      totals: calcTotals(lines, couponCode, shippingMethod === "express"),
      items: lines,
      customer: {
        name: `${pickOne(random, FIRST_NAMES)} ${pickOne(random, LAST_NAMES)}`,
        mobile: `09${String(Math.floor(random() * 1e9)).padStart(9, "0")}`,
        province: location.province,
        city: location.city,
        address: `${pickOne(random, STREETS)}، کوچه‌ی ${1 + Math.floor(random() * 30)}، پلاک ${1 + Math.floor(random() * 120)}`,
        postal: String(Math.floor(1e9 + random() * 9e9)),
        note: random() < 0.2 ? "لطفاً قبل از ارسال تماس بگیرید." : "",
      },
      history: buildHistory(status, createdAtMs),
    };
  });
}
