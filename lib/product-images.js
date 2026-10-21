// قرارداد مشترک تصویرهای محصول؛ هم سمت سرور (اعتبارسنجی) و هم کلاینت (فرم پنل و سایت) از اینجا می‌خوانند.
// تصویرها فقط به‌صورت آدرسِ داخلی «/api/images/<شناسه>» روی محصول ذخیره می‌شوند.

export const MAX_PRODUCT_IMAGES = 8;

export const IMAGE_URL_PREFIX = "/api/images/";
export const IMAGE_ID_PATTERN = "[a-f0-9]{24}";
export const IMAGE_URL_REGEX = new RegExp(`^${IMAGE_URL_PREFIX}${IMAGE_ID_PATTERN}$`);
export const IMAGE_ID_REGEX = new RegExp(`^${IMAGE_ID_PATTERN}$`);

export const imageIdFromUrl = (url) => String(url).slice(IMAGE_URL_PREFIX.length);

/** محصول‌های قدیمی فیلد images ندارند؛ برای آن‌ها لیست خالی است و گرافیک SVG نمایش داده می‌شود. */
export const productPhotos = (product) => (Array.isArray(product?.images) ? product.images : []);

/** آدرس تصویری که از مرورگر می‌آید (مثلاً سبد در localStorage) را فقط اگر قالب داخلی درست داشت برمی‌گرداند؛ وگرنه null. */
export const validPhoto = (url) => (typeof url === "string" && IMAGE_URL_REGEX.test(url) ? url : null);
