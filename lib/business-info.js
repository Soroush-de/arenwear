import { site } from "./site";
import { EXPRESS_COST, FREE_SHIP, SHIP_COST } from "./pricing";
import { toman } from "./format";

// تاریخ آخرین بازبینی متن‌های حقوقی (شمسی). با هر تغییر در صفحه‌های قوانین، حریم خصوصی و ... عوضش کن.
export const LEGAL_UPDATED = "۱۴۰۵/۰۷/۲۸";

// مقدارهایی که داخل [ ] هستند هنوز پر نشده‌اند. تا وقتی هر صفحه حتی یک [ ] دارد:
//  • در صفحه زرد علامت می‌خورد،
//  • برای گوگل noindex است و در sitemap نمی‌آید.
// فهرست کامل در docs/LEGAL_CHECKLIST.md است.
export const business = {
  brand: site.name,
  brandFa: "آرن",
  title: site.title,
  phone: site.phone,
  legalName: "[نام حقوقی یا نام صاحب فروشگاه]",
  email: "[ایمیل پشتیبانی]",
  supportHours: "[ساعت پاسخ‌گویی تلفنی]",
  disputeAuthority: "[مرجع رسیدگی به اختلاف]",

  // ارسال: از خود کد قیمت‌گذاری (lib/pricing.js) می‌آید تا متن و سبد هیچ‌وقت ناهماهنگ نشوند.
  shipping: {
    standard: toman(SHIP_COST),
    express: toman(EXPRESS_COST),
    freeFrom: toman(FREE_SHIP),
    isfahanHours: "۲۴ ساعت",
    otherCities: "۲ تا ۴ روز کاری",
    expressWindow: "تحویل فردا",
    expressCities: "[شهرهای مشمول ارسال اکسپرس]",
  },

  // تعویض و بازگشت: ۷ روز تعویض سایز از متن فعلی صفحه‌ی محصول آمده؛ بقیه تصمیم کسب‌وکار است.
  returns: {
    exchangeDays: "۷ روز",
    returnWindow: "[مهلت بازگشت کالا]",
    refundTime: "[مدت بازگشت وجه]",
    returnShippingPayer: "[هزینه‌ی ارسال مرجوعی بر عهده‌ی چه کسی است]",
    itemCondition: "[شرایط کالای قابل تعویض و بازگشت]",
    nonReturnable: "[کالاهای غیرقابل بازگشت]",
    defectPolicy: "[رویه‌ی کالای معیوب یا اشتباه]",
    inStoreExchange: "[امکان تعویض حضوری در شعبه‌ها]",
  },

  vatNote: "[وضعیت مالیات بر ارزش افزوده در قیمت‌ها]",
  cancelPolicy: "[شرایط لغو سفارش]",
  invoicePolicy: "[امکان صدور فاکتور رسمی]",
  dataRetention: "[مدت نگهداری اطلاعات سفارش]",
  story: "[داستان و سال تأسیس برند]",
};

/** نشانه‌ی جای خالی: هر چیزی داخل [ ]. */
export const PLACEHOLDER_REGEX = /\[[^\]\n]+\]/g;
