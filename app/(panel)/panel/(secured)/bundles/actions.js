"use server";

import { revalidatePath } from "next/cache";
import { getBundleRepository } from "@/lib/bundle-store";
import { listAllProducts } from "@/lib/product-store";
import { toBundleRecord, validateBundleInput } from "@/lib/panel/bundle-schema";
import { requireStaffSession } from "@/lib/staff-auth/session";

// سایت ایستاست؛ بعد از هر تغییر کل سایت (کارت‌ها، صفحه‌ی محصول و صفحه‌ی ست‌ها) دوباره ساخته می‌شود.
const refreshSite = () => revalidatePath("/", "layout");

/** mode: "create" | "edit". نتیجه: { ok, slug } یا { ok: false, message, errors }. */
export async function saveBundleAction(input, mode) {
  await requireStaffSession();

  const parsed = validateBundleInput(input);
  if (!parsed.ok) return { ok: false, message: "چند فیلد نیاز به اصلاح دارد.", errors: parsed.errors };

  // محصولِ ناموجود در انبار، ست را خراب می‌کند؛ پس قبل از ذخیره همه‌ی محصول‌ها باید وجود داشته باشند.
  const known = new Set((await listAllProducts()).map((product) => product.slug));
  if (parsed.data.items.some((slug) => !known.has(slug))) {
    const message = "یکی از محصول‌های انتخاب‌شده دیگر پیدا نمی‌شود.";
    return { ok: false, message, errors: { items: message } };
  }

  const repository = await getBundleRepository();
  const existing = await repository.findBySlug(parsed.data.slug);
  if (mode === "create" && existing) {
    const message = "این شناسه‌ی آدرس قبلاً استفاده شده.";
    return { ok: false, message, errors: { slug: message } };
  }
  if (mode === "edit" && !existing) return { ok: false, message: "این ست دیگر پیدا نمی‌شود." };

  const nextId = Math.max(0, ...(await repository.list()).map((bundle) => bundle.id)) + 1;
  const bundle = toBundleRecord(parsed.data, existing, nextId);
  await repository.save(bundle);

  refreshSite();
  return { ok: true, slug: bundle.slug };
}

export async function setBundlePublishedAction(slug, isPublished) {
  await requireStaffSession();

  const repository = await getBundleRepository();
  const bundle = await repository.findBySlug(slug);
  if (!bundle) return { ok: false, message: "این ست دیگر پیدا نمی‌شود." };

  await repository.save({ ...bundle, isPublished: Boolean(isPublished) });
  refreshSite();
  return { ok: true };
}

export async function deleteBundleAction(slug) {
  await requireStaffSession();

  const repository = await getBundleRepository();
  if (!(await repository.findBySlug(slug))) return { ok: false, message: "این ست دیگر پیدا نمی‌شود." };

  await repository.remove(slug);
  refreshSite();
  return { ok: true };
}
