import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/staff-auth/session";
import { MAX_IMAGE_BYTES, getImageRepository, imageIdFor, imageUrlFor, sniffImageType } from "@/lib/image-store";

// کوکی نشست کارکنان فقط برای مسیرهای زیر /panel ارسال می‌شود؛ برای همین بارگذاری اینجا است، نه زیر /api.
const fail = (message, status) => NextResponse.json({ ok: false, message }, { status });

export async function POST(request) {
  if (!(await getStaffSession())) return fail("نشست تو تمام شده؛ دوباره وارد پنل شو.", 401);

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail("فایل دریافت نشد.", 400);
  }

  const file = form.get("file");
  if (!file || typeof file === "string") return fail("فایل دریافت نشد.", 400);
  if (file.size > MAX_IMAGE_BYTES) return fail("حجم تصویر بعد از کوچک‌شدن هم زیاد است؛ عکس سبک‌تری انتخاب کن.", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) return fail("فقط تصویر JPG، PNG یا WebP قبول است.", 415);

  const id = imageIdFor(bytes);
  await getImageRepository().save({ id, type, data: Buffer.from(bytes).toString("base64") });

  return NextResponse.json({ ok: true, url: imageUrlFor(id) });
}
