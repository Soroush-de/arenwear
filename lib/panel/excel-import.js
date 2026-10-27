// پارس و گروه‌بندی ردیف‌های اکسل برای ایجاد گروهی محصول.
// هر ردیف یک SKU است (نام + کد + قیمت ریال). ردیف‌های هم‌نام یک محصول می‌شوند.

import { toEn } from "@/lib/format";
import { CATEGORIES, COLORS } from "@/lib/products";
import { sizePool } from "./product-options";

export const IMPORT_LIMITS = {
  maxRows: 2000,
  maxProducts: 300,
};

/** قیمت اکسل ریال است و .00 اضافه دارد → تومان صحیح. */
export function rialToToman(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(0, Math.round(raw / 10));
  }
  const text = toEn(String(raw ?? ""))
    .replace(/[,٬،\s]/g, "")
    .replace(/\.0+$/, "");
  if (!text) return null;
  const n = Number(text);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.round(n / 10));
}

const COLOR_BY_HINT = {
  0: "black",
  1: "white",
  2: "gray",
  4: "navy",
  7: "olive",
  8: "sand",
  10: "red",
  15: "pink",
  18: "blue",
  20: "lime",
  27: "navy",
  29: "olive",
  31: "black",
  40: "sand",
};

/** حدس دسته از نام فارسی. */
export function guessCategory(name) {
  const n = String(name || "");
  if (/کیف|بادی\s*بگ|بگ|کوله|جامدادی/i.test(n)) return "bag";
  if (/کلاه|کپ|بخیه/i.test(n)) return "cap";
  if (/جوراب/i.test(n)) return "socks";
  if (/کفش|اسنیکر|کتانی/i.test(n)) return "shoes";
  if (/هودی|سوییشرت|سویشرت/i.test(n)) return "hoodie";
  if (/لگینگ|لگ/i.test(n)) return "leggings";
  if (/شلوارک|شورت/i.test(n)) return "shorts";
  if (/پولو/i.test(n)) return "polo";
  if (/آستین\s*بلند|لانگ/i.test(n)) return "longsleeve";
  if (/تی\s*شرت|تیشرت|تی‌شرت/i.test(n)) return "tshirt";
  return "bag";
}

/**
 * پارس کد SKU:
 * - free / یک‌سایز
 * - F/M → women/men
 * - عدد انتهایی → hint رنگ
 * مثال‌ها: Ufree13131, ufree135 10, BF131-0, T-M-12-L-31
 */
export function parseSku(code) {
  const raw = toEn(String(code ?? "")).trim();
  const compact = raw.replace(/\s+/g, "");
  const upper = compact.toUpperCase();

  let gender = null;
  if (/\bF\b|-F-|\/F|FEMALE/i.test(raw) || upper.includes("FEMALE")) gender = "women";
  else if (/\bM\b|-M-|\/M|MALE/i.test(raw) || upper.includes("MALE")) gender = "men";
  // Ufree / free → بدون سایز مشخص
  const isFree = /free/i.test(compact);

  let size = null;
  if (isFree) size = "یک‌سایز";
  else {
    const sizeMatch = upper.match(/(?:^|[^A-Z0-9])(XXXL|XXL|XL|L|M|S)(?:[^A-Z0-9]|$)/);
    if (sizeMatch) size = sizeMatch[1] === "S" || sizeMatch[1] === "M" || sizeMatch[1] === "L" || sizeMatch[1] === "XL" || sizeMatch[1] === "XXL" || sizeMatch[1] === "XXXL" ? sizeMatch[1] : null;
  }

  // آخرین گروه عددی → hint رنگ
  const numGroups = compact.match(/\d+/g) || [];
  const colorHint = numGroups.length ? Number(numGroups[numGroups.length - 1]) : null;
  const color = colorHint != null && COLOR_BY_HINT[colorHint] ? COLOR_BY_HINT[colorHint] : null;

  // مدل پایه برای slug: حروف اول بدون free/size
  const base = compact
    .replace(/free/gi, "")
    .replace(/[-_\s]+/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 24);

  return { raw, gender, size, color, colorHint, base, isFree };
}

function slugifyName(name, fallback) {
  // slug فقط لاتین مجاز است؛ از کد پایه یا hash نام استفاده می‌کنیم
  const fromFa = String(name || "")
    .trim()
    .toLowerCase();
  // نگه‌داشتن فقط اگر قبلاً لاتین بود
  const latin = fromFa.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (latin.length >= 3) return latin.slice(0, 50);
  return fallback;
}

/**
 * ردیف‌های خام → گروه‌های محصول آمادهٔ پیش‌نویس.
 * rows: [{ name, code, price }]
 */
export function groupImportRows(rows) {
  const groups = new Map();

  for (const row of rows) {
    const name = String(row.name ?? "").trim();
    const code = String(row.code ?? "").trim();
    if (!name || !code) continue;

    const priceToman = rialToToman(row.price);
    if (priceToman == null || priceToman < 1000) continue;

    const key = name;
    if (!groups.has(key)) {
      groups.set(key, {
        name,
        skus: [],
        prices: [],
        genders: new Set(),
        sizes: new Set(),
        colors: new Set(),
        bases: [],
      });
    }
    const g = groups.get(key);
    const parsed = parseSku(code);
    g.skus.push({ code, ...parsed, priceToman });
    g.prices.push(priceToman);
    if (parsed.gender) g.genders.add(parsed.gender);
    if (parsed.size) g.sizes.add(parsed.size);
    if (parsed.color) g.colors.add(parsed.color);
    if (parsed.base) g.bases.push(parsed.base);
  }

  const products = [];
  let index = 0;
  for (const g of groups.values()) {
    index += 1;
    const category = guessCategory(g.name);
    const pool = sizePool(category);

    let gender = "unisex";
    if (g.genders.size === 1) gender = [...g.genders][0];
    else if (g.genders.has("women") && !g.genders.has("men")) gender = "women";
    else if (g.genders.has("men") && !g.genders.has("women")) gender = "men";

    // سایزها: از SKUها؛ اگر خالی و دسته bag/cap → یک‌سایز
    let sizes = [...g.sizes].filter((s) => pool.includes(s));
    if (sizes.length === 0) {
      if (pool.includes("یک‌سایز")) sizes = ["یک‌سایز"];
      else sizes = pool.slice(0, 1);
    }

    // رنگ‌ها
    let colors = [...g.colors].filter((c) => Object.hasOwn(COLORS, c));
    if (colors.length === 0) colors = ["black"];

    // قیمت: پرتکرارترین یا میانه
    const sorted = [...g.prices].sort((a, b) => a - b);
    const price = sorted[Math.floor(sorted.length / 2)];

    const baseCode = g.bases[0] || `item${index}`;
    const slugBase = slugifyName(g.name, baseCode.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `import-${index}`);
    const slug = `${slugBase}`.replace(/-+/g, "-").slice(0, 50) || `import-${index}`;

    products.push({
      name: g.name,
      slug,
      gender,
      category,
      activity: category === "bag" || category === "cap" ? ["daily"] : ["daily", "gym"],
      colors,
      price,
      old: null,
      tag: "new",
      sizes,
      soldOut: [],
      desc: "",
      features: "",
      stats: [70, 80, 70],
      isPublished: false,
      images: [],
      colorImages: {},
      // متادیتای import برای نمایش در UI
      _importMeta: {
        skuCount: g.skus.length,
        skus: g.skus.map((s) => s.code),
        priceMin: sorted[0],
        priceMax: sorted[sorted.length - 1],
      },
    });
  }

  return products;
}

/**
 * پارس متن CSV/TSV ساده (خروجی اکسل → Save as CSV یا کپی از شیت).
 * انتظار ستون‌ها: نام | کد | قیمت  (ترتیب آزاد اگر هدر داشته باشد)
 */
export function parseDelimitedText(text) {
  const lines = String(text || "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return { rows: [], error: "فایل خالی است." };

  const splitLine = (line) => {
    // پشتیبانی CSV با کوتیشن و TSV
    if (line.includes("\t")) return line.split("\t").map((c) => c.trim());
    const cells = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else inQ = !inQ;
      } else if ((ch === "," || ch === ";") && !inQ) {
        cells.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    cells.push(cur.trim());
    return cells;
  };

  const matrix = lines.map(splitLine);
  const header = matrix[0].map((h) => toEn(h).toLowerCase());

  const nameIdx = header.findIndex((h) => /name|عنوان|نام|title|product/.test(h));
  const codeIdx = header.findIndex((h) => /code|کد|sku|barcode|بارکد/.test(h));
  const priceIdx = header.findIndex((h) => /price|قیمت|مبلغ|rial|ریال/.test(h));

  const hasHeader = nameIdx >= 0 || codeIdx >= 0 || priceIdx >= 0;
  const start = hasHeader ? 1 : 0;

  // بدون هدر: فرض ستون A=نام B=کد C=قیمت (مطابق شیت کاربر)
  const ni = hasHeader && nameIdx >= 0 ? nameIdx : 0;
  const ci = hasHeader && codeIdx >= 0 ? codeIdx : 1;
  const pi = hasHeader && priceIdx >= 0 ? priceIdx : 2;

  const rows = [];
  for (let i = start; i < matrix.length; i++) {
    const cells = matrix[i];
    if (cells.length < 2) continue;
    const name = cells[ni] ?? "";
    const code = cells[ci] ?? "";
    const price = cells[pi] ?? "";
    if (!String(name).trim() && !String(code).trim()) continue;
    rows.push({ name, code, price, line: i + 1 });
  }

  if (rows.length === 0) return { rows: [], error: "هیچ ردیف معتبری پیدا نشد." };
  if (rows.length > IMPORT_LIMITS.maxRows) {
    return { rows: [], error: `حداکثر ${IMPORT_LIMITS.maxRows} ردیف در هر بار.` };
  }
  return { rows };
}
