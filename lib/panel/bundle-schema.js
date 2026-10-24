// اعتبارسنجی ست با zod و ساخت رکورد ذخیره‌شونده. فقط سمت سرور (server action) استفاده می‌شود.
import { z } from "zod";
import { toEn } from "@/lib/format";
import { BUNDLE_LIMITS } from "@/lib/bundles";

const { minItems, maxItems, minDiscount, maxDiscount } = BUNDLE_LIMITS;

const discount = z.preprocess(
  (value) => (typeof value === "number" ? value : Number(toEn(String(value ?? "")).replace(/[٪%\s]/g, "")) || undefined),
  z
    .number({ error: "درصد تخفیف را به عدد وارد کن." })
    .int("درصد تخفیف باید عدد صحیح باشد.")
    .min(minDiscount, `تخفیف حداقل ${minDiscount} درصد باشد.`)
    .max(maxDiscount, `تخفیف حداکثر ${maxDiscount} درصد باشد.`),
);

const bundleSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(3, "شناسه‌ی آدرس حداقل ۳ نویسه باشد.")
      .max(60, "شناسه‌ی آدرس حداکثر ۶۰ نویسه باشد.")
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "فقط حروف کوچک لاتین، عدد و خط‌تیره (مثل run-set-men)."),
    name: z.string().trim().min(2, "نام ست را وارد کن.").max(60, "نام ست خیلی بلند است."),
    tagline: z.string().trim().max(120, "توضیح کوتاه حداکثر ۱۲۰ نویسه باشد."),
    items: z.array(z.string()).min(minItems, `حداقل ${minItems} محصول انتخاب کن.`).max(maxItems, `حداکثر ${maxItems} محصول می‌شود انتخاب کرد.`),
    discount,
    isPublished: z.boolean(),
  })
  .superRefine((data, context) => {
    if (new Set(data.items).size !== data.items.length) {
      context.addIssue({ code: "custom", path: ["items"], message: "یک محصول دو بار انتخاب شده." });
    }
  });

/** خروجی: { ok: true, data } یا { ok: false, errors: { فیلد: پیام } }. */
export function validateBundleInput(input) {
  const result = bundleSchema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };

  const errors = {};
  result.error.issues.forEach((issue) => {
    errors[String(issue.path[0] ?? "form")] ??= issue.message;
  });
  return { ok: false, errors };
}

/** رکورد ذخیره‌شونده. شناسه‌ی عددی و slug در ویرایش دست‌نخورده می‌مانند. */
export function toBundleRecord(data, existing, nextId) {
  return {
    id: existing?.id ?? nextId,
    slug: existing?.slug ?? data.slug,
    name: data.name,
    tagline: data.tagline,
    items: data.items,
    discount: data.discount,
    isPublished: data.isPublished,
  };
}

export const emptyBundleDraft = () => ({ slug: "", name: "", tagline: "", items: [], discount: "10", isPublished: true });

export const toBundleDraft = (bundle) => ({
  slug: bundle.slug,
  name: bundle.name,
  tagline: bundle.tagline ?? "",
  items: bundle.items,
  discount: String(bundle.discount),
  isPublished: bundle.isPublished,
});
