import { toEn } from "@/lib/format";

const TRACKING_PATTERN = /^[A-Z0-9]{5,30}$/;

/** ارقام فارسی را لاتین می‌کند و فاصله/خط‌تیره را برمی‌دارد. خروجی: { ok, code } یا { ok: false, message } */
export function parseTrackingCode(value) {
  const code = toEn(String(value ?? "")).replace(/[\s\-_]/g, "").toUpperCase();
  if (!code) return { ok: false, message: "برای ارسال، کد رهگیری مرسوله را وارد کن." };
  if (!TRACKING_PATTERN.test(code)) return { ok: false, message: "کد رهگیری معتبر نیست (۵ تا ۳۰ حرف لاتین یا عدد)." };
  return { ok: true, code };
}
