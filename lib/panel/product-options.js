// گزینه‌ها و پیش‌نویس فرم محصول؛ بدون zod تا به بسته‌ی مرورگر اضافه نشود. اعتبارسنجی در product-schema.js (فقط سرور).
import { ACTIVITIES, CATEGORIES, CLOTH, COLORS, GENDERS, sizesFor } from "@/lib/products";

export const GENDER_OPTIONS = [...GENDERS, { id: "unisex", label: "یونیسکس" }];

export const TAG_OPTIONS = [
  { id: "none", label: "بدون برچسب" },
  { id: "new", label: "جدید" },
  { id: "best", label: "پرفروش" },
  { id: "sale", label: "حراج" },
];

export const STAT_FIELDS = [
  { index: 0, label: "کشسانی" },
  { index: 1, label: "تنفس‌پذیری" },
  { index: 2, label: "سبکی" },
];

export { ACTIVITIES, CATEGORIES, COLORS };

const SHOE_SIZES = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];

/** همه‌ی سایزهای ممکن برای یک دسته؛ فرم فقط از همین‌ها اجازه‌ی انتخاب می‌دهد. */
export function sizePool(category) {
  if (category === "shoes") return SHOE_SIZES;
  if (category === "socks") return ["36-40", "41-45"];
  if (category === "cap" || category === "bag") return ["یک‌سایز"];
  return CLOTH;
}

export const ALL_SIZES = [...new Set(["shoes", "socks", "cap", "tshirt"].flatMap(sizePool))];

export function emptyDraft() {
  return {
    slug: "",
    name: "",
    gender: "men",
    category: "tshirt",
    activity: [],
    colors: [],
    price: "",
    old: "",
    tag: "none",
    sizes: sizesFor("tshirt", "men"),
    soldOut: [],
    desc: "",
    features: "",
    stats: [70, 80, 70],
    isPublished: true,
    images: [],
    colorImages: {},
  };
}

export function toDraft(product) {
  return {
    slug: product.slug,
    name: product.name,
    gender: product.gender,
    category: product.category,
    activity: [...product.activity],
    colors: [...product.colors],
    price: String(product.price),
    old: product.old ? String(product.old) : "",
    tag: product.tag ?? "none",
    sizes: [...product.sizes],
    soldOut: [...product.soldOut],
    desc: product.desc ?? "",
    features: (product.features ?? []).join("\n"),
    stats: [...(product.stats ?? [70, 80, 70])],
    isPublished: product.isPublished ?? true,
    images: [...(product.images ?? [])],
    colorImages: Object.fromEntries(Object.entries(product.colorImages ?? {}).map(([key, list]) => [key, [...list]])),
  };
}
