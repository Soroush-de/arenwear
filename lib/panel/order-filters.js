import { toEn } from "@/lib/format";
import { ORDER_STATUS_IDS } from "./order-status";
import { SHIPPING_METHODS } from "./shipping-methods";

export const ALL = "all";

export const ORDER_SORTS = [
  { id: "newest", label: "جدیدترین" },
  { id: "oldest", label: "قدیمی‌ترین" },
  { id: "highest", label: "بیشترین مبلغ" },
  { id: "lowest", label: "کمترین مبلغ" },
];

const MILLION = 1_000_000;

export const PRICE_RANGES = [
  { id: "under-1m", label: "زیر ۱ میلیون", min: 0, max: MILLION },
  { id: "1m-3m", label: "۱ تا ۳ میلیون", min: MILLION, max: 3 * MILLION },
  { id: "3m-6m", label: "۳ تا ۶ میلیون", min: 3 * MILLION, max: 6 * MILLION },
  { id: "over-6m", label: "بالای ۶ میلیون", min: 6 * MILLION, max: Infinity },
];

export const PAGE_SIZES = [10, 20, 50];

export const DEFAULT_FILTERS = {
  search: "",
  status: ALL,
  shippingMethod: ALL,
  city: ALL,
  priceRange: ALL,
  dateFrom: "",
  dateTo: "",
  sort: "newest",
  page: 1,
  pageSize: PAGE_SIZES[0],
  orderId: "",
};

// نام پارامتر در آدرس برای هر فیلتر؛ آدرس قابل‌اشتراک و با دکمه‌ی برگشت سازگار می‌ماند.
const QUERY_PARAM_BY_FILTER = {
  search: "q",
  status: "status",
  shippingMethod: "shipping",
  city: "city",
  priceRange: "price",
  dateFrom: "from",
  dateTo: "to",
  sort: "sort",
  page: "page",
  pageSize: "size",
  orderId: "order",
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const firstValue = (value) => (Array.isArray(value) ? value[0] : value);

const pickAllowed = (value, allowedIds, fallback) => (allowedIds.includes(value) ? value : fallback);

const parsePositiveInteger = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const parseIsoDate = (value) => (ISO_DATE_PATTERN.test(value ?? "") ? value : "");

/** ورودی یک آبجکت ساده از پارامترهای آدرس است (searchParams سرور یا Object.fromEntries کلاینت). */
export function parseOrderFilters(rawParams = {}) {
  const read = (filterName) => firstValue(rawParams[QUERY_PARAM_BY_FILTER[filterName]]);

  return {
    search: String(read("search") ?? "").trim().slice(0, 80),
    status: pickAllowed(read("status"), ORDER_STATUS_IDS, ALL),
    shippingMethod: pickAllowed(read("shippingMethod"), SHIPPING_METHODS.map((m) => m.id), ALL),
    city: String(read("city") ?? ALL).slice(0, 40) || ALL,
    priceRange: pickAllowed(read("priceRange"), PRICE_RANGES.map((r) => r.id), ALL),
    dateFrom: parseIsoDate(read("dateFrom")),
    dateTo: parseIsoDate(read("dateTo")),
    sort: pickAllowed(read("sort"), ORDER_SORTS.map((s) => s.id), DEFAULT_FILTERS.sort),
    page: parsePositiveInteger(read("page"), 1),
    pageSize: pickAllowed(
      parsePositiveInteger(read("pageSize"), PAGE_SIZES[0]),
      PAGE_SIZES,
      PAGE_SIZES[0],
    ),
    orderId: String(read("orderId") ?? "").slice(0, 40),
  };
}

/** فقط مقدارهای غیرپیش‌فرض وارد آدرس می‌شوند تا آدرس تمیز بماند. */
export function serializeOrderFilters(filters) {
  const params = new URLSearchParams();
  Object.entries(QUERY_PARAM_BY_FILTER).forEach(([filterName, paramName]) => {
    const value = filters[filterName];
    if (value !== DEFAULT_FILTERS[filterName] && value !== "") {
      params.set(paramName, String(value));
    }
  });
  return params;
}

const FILTER_NAMES_SHOWN_AS_ACTIVE = [
  "search",
  "status",
  "shippingMethod",
  "city",
  "priceRange",
  "dateFrom",
  "dateTo",
];

export const countActiveFilters = (filters) =>
  FILTER_NAMES_SHOWN_AS_ACTIVE.filter((name) => filters[name] !== DEFAULT_FILTERS[name]).length;

/** برای جستجو: ارقام فارسی/عربی به لاتین و «ی/ک» عربی به فارسی تبدیل می‌شوند. */
export const normalizeSearchText = (text) =>
  toEn(String(text ?? ""))
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .toLowerCase()
    .trim();
