"use server";

import { revalidatePath } from "next/cache";
import { getProductRepository } from "@/lib/product-store";
import { getImageRepository } from "@/lib/image-store";
import { imageIdFromUrl } from "@/lib/product-images";
import { toProductRecord, validateProductInput } from "@/lib/panel/product-schema";
import { requireStaffSession } from "@/lib/staff-auth/session";

// سایت صفحه‌های محصول و فروشگاه را ایستا نگه می‌دارد؛ بعد از هر تغییر کل سایت دوباره ساخته می‌شود.
const refreshSite = () => revalidatePath("/", "layout");

/** mode: "create" | "edit". نتیجه: { ok, slug } یا { ok: false, message, errors }. */
export async function saveProductAction(input, mode) {
  await requireStaffSession();

  const parsed = validateProductInput(input);
  if (!parsed.ok) return { ok: false, message: "چند فیلد نیاز به اصلاح دارد.", errors: parsed.errors };

  // آدرسی که تصویرش در انبار نیست (مثلاً با حافظه‌ی موقت ری‌استارت‌شده) صفحه‌ی محصول را خراب می‌کند.
  const imageRepository = getImageRepository();
  const urls = [...new Set([...parsed.data.images, ...Object.values(parsed.data.colorImages).flat()])];
  const present = await Promise.all(urls.map((url) => imageRepository.has(imageIdFromUrl(url))));
  if (present.includes(false)) {
    const message = "یکی از تصویرها در انبار پیدا نشد؛ آن را حذف و دوباره بارگذاری کن.";
    return { ok: false, message, errors: { images: message, colorImages: message } };
  }

  const repository = await getProductRepository();
  const existing = await repository.findBySlug(parsed.data.slug);

  if (mode === "create" && existing) {
    return { ok: false, message: "این شناسه‌ی آدرس قبلاً استفاده شده.", errors: { slug: "این شناسه‌ی آدرس قبلاً استفاده شده." } };
  }
  if (mode === "edit" && !existing) return { ok: false, message: "این محصول دیگر پیدا نمی‌شود." };

  const nextId = Math.max(0, ...(await repository.list()).map((product) => product.id)) + 1;
  const product = toProductRecord(parsed.data, existing, nextId);
  await repository.save(product);

  refreshSite();
  return { ok: true, slug: product.slug };
}

export async function setProductPublishedAction(slug, isPublished) {
  await requireStaffSession();

  const repository = await getProductRepository();
  const product = await repository.findBySlug(slug);
  if (!product) return { ok: false, message: "این محصول دیگر پیدا نمی‌شود." };

  await repository.save({ ...product, isPublished: Boolean(isPublished) });
  refreshSite();
  return { ok: true };
}
