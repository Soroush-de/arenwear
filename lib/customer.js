import { fa, MOBILE, toEn } from "./format";

export const CUSTOMER_KEY = "aren-customer-v1";
const NAME_MAX = 60;

export function validateCustomer({ name = "", mobile = "" }) {
  const errors = {};
  const nameLength = name.trim().length;
  if (nameLength < 3 || nameLength > NAME_MAX) errors.name = `نام و نام خانوادگی باید بین ${fa(3)} تا ${fa(NAME_MAX)} حرف باشد`;
  if (!MOBILE.test(toEn(mobile.trim())))
    errors.mobile = "شماره‌ی موبایل معتبر نیست (مثل ۰۹۱۲۳۴۵۶۷۸۹)";
  return errors;
}
