// اعتبارسنجی محصول با zod و ساخت رکورد ذخیره‌شونده. فقط سمت سرور (server action) استفاده می‌شود.
import { z } from "zod";
import { MAX_PRICE, MIN_PRICE } from "@/lib/panel/price-limits";
import { toEn } from "@/lib/format";
import { ACTIVITIES, CATEGORIES, COLORS, DESC, FEATURES } from "@/lib/products";
import { IMAGE_URL_REGEX, MAX_COLOR_IMAGES, MAX_PRODUCT_IMAGES, MAX_TOTAL_IMAGES } from "@/lib/product-images";
import { ALL_SIZES, GENDER_OPTIONS, TAG_OPTIONS, sizePool } from "./product-options";

const MAX_FEATURES = 6;

// «۱٬۲۰۰٬۰۰۰» یا «1,200,000» یا «۱۲۰۰۰۰۰» همه عدد معتبرند.
const parseMoney = (value) => {
  if (typeof value === "number") return value;
  const text = toEn(String(value ?? "")).replace(/[,٬،\s]/g, "");
  return text === "" ? undefined : Number(text);
};

const price = z.preprocess(
  parseMoney,
  z
    .number({ error: "قیمت را به عدد وارد کن." })
    .int("قیمت باید عدد صحیح باشد.")
    .min(MIN_PRICE, "قیمت خیلی کم است.")
    .max(MAX_PRICE, "قیمت خیلی زیاد است."),
);

const oldPrice = z.preprocess(
  (value) => parseMoney(value) ?? null,
  z.number({ error: "قیمت قبلی را به عدد وارد کن." }).int().min(MIN_PRICE).max(MAX_PRICE).nullable(),
);

const ids = (list) => list.map((item) => item.id ?? item);

const productSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(3, "شناسه‌ی آدرس حداقل ۳ نویسه باشد.")
      .max(60, "شناسه‌ی آدرس حداکثر ۶۰ نویسه باشد.")
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "فقط حروف کوچک لاتین، عدد و خط‌تیره (مثل flex-tee-men)."),
    name: z.string().trim().min(2, "نام محصول را وارد کن.").max(80, "نام محصول خیلی بلند است."),
    gender: z.enum(ids(GENDER_OPTIONS), { error: "جنسیت نامعتبر است." }),
    category: z.enum(ids(CATEGORIES), { error: "دسته را انتخاب کن." }),
    activity: z.array(z.enum(ids(ACTIVITIES))).min(1, "حداقل یک فعالیت انتخاب کن."),
    colors: z.array(z.enum(Object.keys(COLORS))).min(1, "حداقل یک رنگ انتخاب کن."),
    price,
    old: oldPrice,
    tag: z.enum(ids(TAG_OPTIONS), { error: "برچسب نامعتبر است." }),
    sizes: z.array(z.enum(ALL_SIZES)).min(1, "حداقل یک سایز انتخاب کن."),
    soldOut: z.array(z.string()),
    desc: z.string().trim().max(400, "توضیح خیلی بلند است (حداکثر ۴۰۰ نویسه)."),
    features: z.string().max(600, "ویژگی‌ها خیلی بلند است."),
    stats: z.tuple([z.coerce.number().min(0).max(100), z.coerce.number().min(0).max(100), z.coerce.number().min(0).max(100)]),
    isPublished: z.boolean(),
    // آدرس‌های داخلی تصویر؛ ترتیب مهم است و اولی تصویر اصلی (کارت و بالای صفحه‌ی محصول) است. محصول قدیمی بدون فیلد هم معتبر است.
    images: z
      .array(z.string().regex(IMAGE_URL_REGEX, "آدرس تصویر نامعتبر است."))
      .max(MAX_PRODUCT_IMAGES, `حداکثر ${MAX_PRODUCT_IMAGES} تصویر می‌شود گذاشت.`)
      .default([]),
    // عکس‌های مخصوص هر رنگ: { کلید رنگ: [آدرس…] }. کلیدِ ناشناخته در superRefine رد می‌شود.
    colorImages: z
      .record(z.string(), z.array(z.string().regex(IMAGE_URL_REGEX, "آدرس تصویر نامعتبر است.")).max(MAX_COLOR_IMAGES, `برای هر رنگ حداکثر ${MAX_COLOR_IMAGES} تصویر می‌شود گذاشت.`))
      .default({}),
  })
  .superRefine((data, context) => {
    const colorLists = Object.entries(data.colorImages);
    if (colorLists.some(([key]) => !Object.hasOwn(COLORS, key))) {
      context.addIssue({ code: "custom", path: ["colorImages"], message: "رنگ نامعتبر برای تصویر." });
    }
    if (colorLists.some(([, list]) => new Set(list).size !== list.length)) {
      context.addIssue({ code: "custom", path: ["colorImages"], message: "یک تصویر دو بار برای یک رنگ اضافه شده." });
    }
    if (new Set([...data.images, ...colorLists.flatMap(([, list]) => list)]).size > MAX_TOTAL_IMAGES) {
      context.addIssue({ code: "custom", path: ["colorImages"], message: `کل تصویرهای یک محصول حداکثر ${MAX_TOTAL_IMAGES} تا باشد.` });
    }
    if (data.old !== null && data.old <= data.price) {
      context.addIssue({ code: "custom", path: ["old"], message: "قیمت قبلی باید از قیمت فعلی بیشتر باشد." });
    }
    if (new Set(data.images).size !== data.images.length) {
      context.addIssue({ code: "custom", path: ["images"], message: "یک تصویر دو بار اضافه شده." });
    }
    const pool = sizePool(data.category);
    if (data.sizes.some((size) => !pool.includes(size))) {
      context.addIssue({ code: "custom", path: ["sizes"], message: "سایزها با دسته‌ی انتخابی هم‌خوانی ندارند." });
    }
    if (data.soldOut.some((size) => !data.sizes.includes(size))) {
      context.addIssue({ code: "custom", path: ["soldOut"], message: "ناموجود فقط برای سایزهای انتخاب‌شده معنی دارد." });
    }
  });

/** خروجی: { ok: true, data } یا { ok: false, errors: { فیلد: پیام } } (اولین پیام هر فیلد). */
export function validateProductInput(input) {
  const result = productSchema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };

  const errors = {};
  result.error.issues.forEach((issue) => {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  });
  return { ok: false, errors };
}

const splitFeatures = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_FEATURES);

/** رکورد ذخیره‌شونده. slug، id، امتیاز و تعداد نظر در ویرایش دست‌نخورده می‌مانند. */
export function toProductRecord(data, existing, nextId) {
  const pool = sizePool(data.category);
  const features = splitFeatures(data.features);
  return {
    id: existing?.id ?? nextId,
    slug: existing?.slug ?? data.slug,
    name: data.name,
    gender: data.gender,
    category: data.category,
    activity: data.activity,
    colors: data.colors,
    price: data.price,
    old: data.old,
    tag: data.tag === "none" ? null : data.tag,
    rating: existing?.rating ?? 0,
    reviews: existing?.reviews ?? 0,
    sizes: pool.filter((size) => data.sizes.includes(size)),
    soldOut: pool.filter((size) => data.soldOut.includes(size)),
    stats: data.stats,
    desc: data.desc || DESC[data.category],
    features: features.length ? features : FEATURES[data.category],
    isPublished: data.isPublished,
    images: data.images,
    // فقط رنگ‌هایی که هنوز روی محصول هستند و عکس دارند ذخیره می‌شوند؛ رنگِ حذف‌شده عکسش را هم با خودش می‌برد.
    colorImages: Object.fromEntries(data.colors.filter((key) => data.colorImages[key]?.length).map((key) => [key, data.colorImages[key]])),
  };
}
