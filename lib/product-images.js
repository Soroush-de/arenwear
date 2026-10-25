// قرارداد مشترک تصویرهای محصول؛ هم سمت سرور (اعتبارسنجی) و هم کلاینت (فرم پنل و سایت) از اینجا می‌خوانند.
// تصویرها فقط به‌صورت آدرسِ داخلی «/api/images/<شناسه>» روی محصول ذخیره می‌شوند.

export const MAX_PRODUCT_IMAGES = 8; // عکس‌های مشترک (جزئیات، جدول سایز…)
export const MAX_COLOR_IMAGES = 6; // عکس‌های هر رنگ
export const MAX_TOTAL_IMAGES = 40; // سقف کل عکس‌های یک محصول

export const IMAGE_URL_PREFIX = "/api/images/";
export const IMAGE_ID_PATTERN = "[a-f0-9]{24}";
export const IMAGE_URL_REGEX = new RegExp(`^${IMAGE_URL_PREFIX}${IMAGE_ID_PATTERN}$`);
export const IMAGE_ID_REGEX = new RegExp(`^${IMAGE_ID_PATTERN}$`);

export const imageIdFromUrl = (url) => String(url).slice(IMAGE_URL_PREFIX.length);

/** محصول‌های قدیمی فیلد images ندارند؛ برای آن‌ها لیست خالی است و گرافیک SVG نمایش داده می‌شود. */
export const productPhotos = (product) => (Array.isArray(product?.images) ? product.images : []);

/** آدرس تصویری که از مرورگر می‌آید (مثلاً سبد در localStorage) را فقط اگر قالب داخلی درست داشت برمی‌گرداند؛ وگرنه null. */
export const validPhoto = (url) => (typeof url === "string" && IMAGE_URL_REGEX.test(url) ? url : null);

const cleanList = (list) => (Array.isArray(list) ? list.filter((url) => typeof url === "string") : []);

/** عکس‌های مخصوص یک رنگ. محصول‌های قدیمی colorImages ندارند و لیست خالی برمی‌گردد. */
export const colorPhotos = (product, colorKey) =>
  product?.colorImages && Object.hasOwn(product.colorImages, colorKey) ? cleanList(product.colorImages[colorKey]) : [];

/** گالری یک رنگ: اول عکس‌های همان رنگ، بعد عکس‌های مشترک. اگر رنگ عکس نداشت فقط مشترک‌ها می‌ماند. */
export const galleryFor = (product, colorKey) => [...new Set([...colorPhotos(product, colorKey), ...productPhotos(product)])];

/** عکس اصلی (کارت، سبد، جستجو) برای یک رنگ؛ بدون عکس null و رابط به گرافیک SVG برمی‌گردد. */
export const coverFor = (product, colorKey) => galleryFor(product, colorKey)[0] ?? null;

/** همه‌ی عکس‌های محصول بدون تکرار؛ گالری رنگ پیش‌فرض اول می‌آید (برای سئو و داده‌ی ساختاریافته). */
export const allPhotos = (product, firstColor = product?.colors?.[0]) => [
  ...new Set([...galleryFor(product, firstColor), ...Object.values(product?.colorImages ?? {}).flatMap(cleanList)]),
];
