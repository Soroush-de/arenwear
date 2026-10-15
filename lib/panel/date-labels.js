// همه‌ی تاریخ‌های پنل به وقت تهران و تقویم شمسی نمایش داده می‌شوند.
const TIME_ZONE = "Asia/Tehran";
const TEHRAN_UTC_OFFSET = "+03:30";
const PERSIAN_LOCALE = "fa-IR-u-ca-persian";

const dateFormatter = new Intl.DateTimeFormat(PERSIAN_LOCALE, {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "long",
  day: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export const formatPersianDate = (isoTimestamp) => dateFormatter.format(new Date(isoTimestamp));

export const formatTime = (isoTimestamp) => timeFormatter.format(new Date(isoTimestamp));

/** ورودی: «YYYY-MM-DD» میلادی. خروجی: میلی‌ثانیه‌ی ابتدای همان روز تهران. */
export const startOfTehranDay = (isoDate) => Date.parse(`${isoDate}T00:00:00.000${TEHRAN_UTC_OFFSET}`);

export const endOfTehranDay = (isoDate) => Date.parse(`${isoDate}T23:59:59.999${TEHRAN_UTC_OFFSET}`);
