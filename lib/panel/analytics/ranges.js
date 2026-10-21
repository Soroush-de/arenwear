// بازه‌های زمانی داشبورد و ابزارهای روزِ تهران (بدون کتابخانه‌ی اضافه؛ فقط Intl).
import { startOfTehranDay } from "../date-labels";

export const DAY_MS = 86_400_000;
const TIME_ZONE = "Asia/Tehran";

export const RANGES = [
  { id: "7", label: "۷ روز اخیر", days: 7 },
  { id: "30", label: "۳۰ روز اخیر", days: 30 },
  { id: "90", label: "۹۰ روز اخیر", days: 90 },
  { id: "all", label: "همه‌ی زمان‌ها", days: null },
];

export const DEFAULT_RANGE_ID = "30";

export const parseRange = (value) => RANGES.find((range) => range.id === value) ?? RANGES.find((range) => range.id === DEFAULT_RANGE_ID);

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const dayLabelFormatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: TIME_ZONE, month: "short", day: "numeric" });
const weekdayFormatter = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "short" });

/** «YYYY-MM-DD» میلادیِ روز تهران؛ کلید گروه‌بندی روزانه. */
export const tehranDayKey = (timestamp) => dayKeyFormatter.format(new Date(timestamp));

export const dayLabel = (dayKey) => dayLabelFormatter.format(new Date(startOfTehranDay(dayKey)));

export const WEEKDAYS = [
  { key: "Sat", label: "شنبه" },
  { key: "Sun", label: "یکشنبه" },
  { key: "Mon", label: "دوشنبه" },
  { key: "Tue", label: "سه‌شنبه" },
  { key: "Wed", label: "چهارشنبه" },
  { key: "Thu", label: "پنجشنبه" },
  { key: "Fri", label: "جمعه" },
];

export const weekdayIndex = (timestamp) => WEEKDAYS.findIndex((day) => day.key === weekdayFormatter.format(new Date(timestamp)));

/** همه‌ی کلیدهای روز از `fromKey` تا `toKey` (هر دو شامل). */
export function listDayKeys(fromKey, toKey) {
  const keys = [];
  for (let ms = startOfTehranDay(fromKey); tehranDayKey(ms) <= toKey; ms += DAY_MS) keys.push(tehranDayKey(ms));
  return keys;
}

/**
 * سفارش‌ها را به «بازه‌ی جاری» و «بازه‌ی قبل از آن هم‌اندازه» (برای مقایسه) تقسیم می‌کند.
 * برای «همه‌ی زمان‌ها» مقایسه‌ای وجود ندارد.
 */
export function splitByRange(orders, range, now = Date.now()) {
  if (!range.days) {
    const earliest = orders.reduce((min, order) => Math.min(min, Date.parse(order.createdAt)), now);
    return { current: orders, previous: [], startMs: earliest, endMs: now, hasComparison: false };
  }
  const startMs = now - range.days * DAY_MS;
  const previousStartMs = startMs - range.days * DAY_MS;
  const timeOf = (order) => Date.parse(order.createdAt);
  return {
    current: orders.filter((order) => timeOf(order) >= startMs && timeOf(order) <= now),
    previous: orders.filter((order) => timeOf(order) >= previousStartMs && timeOf(order) < startMs),
    startMs,
    endMs: now,
    hasComparison: true,
  };
}
