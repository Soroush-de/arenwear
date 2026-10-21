import { createHash } from "node:crypto";
import { getRedisClient } from "@/lib/storage/redis-client";
import { IMAGE_URL_PREFIX } from "@/lib/product-images";
import { createRedisImageRepository } from "./redis-image-repository";
import { createMemoryImageRepository } from "./memory-image-repository";

// سقف بعد از فشرده‌سازی سمت کلاینت. Redis (Upstash REST) درخواست بیشتر از حدود ۱ مگابایت را رد می‌کند
// و base64 حدود یک‌سوم بزرگ‌تر می‌شود؛ ۶۰۰ کیلوبایت با JSON دور آن زیر آن سقف می‌ماند.
export const MAX_IMAGE_BYTES = 600 * 1024;

const redis = getRedisClient();
const repository = redis ? createRedisImageRepository(redis) : createMemoryImageRepository();

/** تنها دروازه‌ی ذخیره‌ی تصویر؛ مثل product-store. */
export const getImageRepository = () => repository;

/** نوع واقعی فایل از روی بایت‌های ابتدایی (به نام و Content-Type ارسالی اعتماد نمی‌کنیم). فقط JPEG، PNG و WebP. */
export function sniffImageType(bytes) {
  if (bytes.length > 12) {
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
    const isPng = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte);
    if (isPng) return "image/png";
    const tag = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
    if (tag(0, 4) === "RIFF" && tag(8, 12) === "WEBP") return "image/webp";
  }
  return null;
}

/** ۲۴ نویسه‌ی اول SHA-256 محتوا. */
export const imageIdFor = (bytes) => createHash("sha256").update(bytes).digest("hex").slice(0, 24);

export const imageUrlFor = (id) => `${IMAGE_URL_PREFIX}${id}`;
