"use server";

import { revalidatePath } from "next/cache";
import { BULK_LIMITS, applyBulkOperation, parseBulkOperation } from "@/lib/panel/bulk-products";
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

/** ویرایش گروهی: slugs لیست محصول‌ها و operation عملیات (publish | hide | discount | clear-discount | adjust). */
export async function bulkUpdateProductsAction(slugs, input) {
  await requireStaffSession();

  const parsed = parseBulkOperation(input);
  if (parsed.error) return { ok: false, message: parsed.error };

  const unique = [...new Set(Array.isArray(slugs) ? slugs.filter((slug) => typeof slug === "string") : [])];
  if (unique.length === 0) return { ok: false, message: "هیچ محصولی انتخاب نشده." };
  if (unique.length > BULK_LIMITS.maxProducts) return { ok: false, message: `در هر بار حداکثر ${BULK_LIMITS.maxProducts} محصول.` };

  const repository = await getProductRepository();
  const found = await Promise.all(unique.map((slug) => repository.findBySlug(slug)));

  const changed = [];
  const skipped = [];
  let same = 0;
  found.forEach((product, index) => {
    if (!product) return skipped.push({ slug: unique[index], name: unique[index], reason: "محصول پیدا نشد" });
    const result = applyBulkOperation(product, parsed.operation);
    if (result.status === "changed") changed.push(result.next);
    else if (result.status === "same") same += 1;
    else skipped.push({ slug: product.slug, name: product.name, reason: result.reason });
  });

  if (changed.length > 0) {
    await repository.saveMany(changed);
    refreshSite();
  }
  return { ok: true, changed: changed.length, same, skipped };
}

/** ایجاد گروهی از اکسل/CSV: text محتوای delimited، products اختیاری از پیش‌نمایش کلاینت. */
export async function bulkImportProductsAction(text) {
  await requireStaffSession();

  const { parseDelimitedText, groupImportRows, IMPORT_LIMITS } = await import("@/lib/panel/excel-import");
  const parsed = parseDelimitedText(text);
  if (parsed.error) return { ok: false, message: parsed.error };

  const drafts = groupImportRows(parsed.rows);
  if (drafts.length === 0) return { ok: false, message: "بعد از پارس هیچ محصولی ساخته نشد. نام، کد و قیمت را چک کن." };
  if (drafts.length > IMPORT_LIMITS.maxProducts) {
    return { ok: false, message: `حداکثر ${IMPORT_LIMITS.maxProducts} محصول در هر بار.` };
  }

  const repository = await getProductRepository();
  const existing = await repository.list();
  const usedSlugs = new Set(existing.map((p) => p.slug));
  let nextId = Math.max(0, ...existing.map((p) => p.id)) + 1;

  const created = [];
  const skipped = [];

  for (const draft of drafts) {
    let slug = draft.slug;
    let n = 2;
    while (usedSlugs.has(slug)) {
      slug = `${draft.slug}-${n}`.slice(0, 60);
      n += 1;
    }

    const input = {
      slug,
      name: draft.name,
      gender: draft.gender,
      category: draft.category,
      activity: draft.activity,
      colors: draft.colors,
      price: draft.price,
      old: draft.old,
      tag: draft.tag,
      sizes: draft.sizes,
      soldOut: draft.soldOut,
      desc: draft.desc,
      features: draft.features,
      stats: draft.stats,
      isPublished: false,
      images: [],
      colorImages: {},
    };

    const validated = validateProductInput(input);
    if (!validated.ok) {
      skipped.push({ name: draft.name, reason: Object.values(validated.errors)[0] || "اعتبارسنجی رد شد" });
      continue;
    }

    const product = toProductRecord(validated.data, null, nextId);
    nextId += 1;
    usedSlugs.add(product.slug);
    created.push(product);
  }

  if (created.length > 0) {
    await repository.saveMany(created);
    refreshSite();
  }

  return {
    ok: true,
    created: created.map((p) => ({ slug: p.slug, name: p.name, price: p.price })),
    skipped,
    rowCount: parsed.rows.length,
  };
}
