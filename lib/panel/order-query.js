import { ALL, PRICE_RANGES, normalizeSearchText } from "./order-filters";
import { paginate } from "./order-pagination";
import { summarizeOrders, countByStatus } from "./order-summary";
import { startOfTehranDay, endOfTehranDay } from "./date-labels";

const SORT_COMPARATORS = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  highest: (a, b) => b.totals.total - a.totals.total,
  lowest: (a, b) => a.totals.total - b.totals.total,
};

function buildSearchableText(order) {
  const { name, mobile, city } = order.customer;
  return normalizeSearchText([order.code, name, mobile, city].join(" "));
}

function createMatchers(filters) {
  const searchText = normalizeSearchText(filters.search);
  const priceRange = PRICE_RANGES.find((range) => range.id === filters.priceRange);
  const createdFrom = filters.dateFrom ? startOfTehranDay(filters.dateFrom) : -Infinity;
  const createdTo = filters.dateTo ? endOfTehranDay(filters.dateTo) : Infinity;

  return [
    (order) => !searchText || buildSearchableText(order).includes(searchText),
    (order) => filters.shippingMethod === ALL || order.shippingMethod === filters.shippingMethod,
    (order) => filters.city === ALL || order.customer.city === filters.city,
    (order) =>
      !priceRange || (order.totals.total >= priceRange.min && order.totals.total < priceRange.max),
    (order) => {
      const createdAt = Date.parse(order.createdAt);
      return createdAt >= createdFrom && createdAt <= createdTo;
    },
  ];
}

export const collectCities = (orders) =>
  [...new Set(orders.map((order) => order.customer.city).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "fa"),
  );

/**
 * شمارنده‌ی تب‌های وضعیت با همه‌ی فیلترها حساب می‌شود به‌جز خودِ وضعیت،
 * تا کاربر ببیند «با این فیلترها، هر وضعیت چند سفارش دارد».
 */
export function queryOrders(orders, filters) {
  const matchers = createMatchers(filters);
  const matchingOtherFilters = orders.filter((order) => matchers.every((matches) => matches(order)));
  const matchingAllFilters =
    filters.status === ALL
      ? matchingOtherFilters
      : matchingOtherFilters.filter((order) => order.status === filters.status);

  return {
    page: paginate([...matchingAllFilters].sort(SORT_COMPARATORS[filters.sort]), filters.page, filters.pageSize),
    summary: summarizeOrders(matchingAllFilters),
    statusCounts: countByStatus(matchingOtherFilters),
    statusTotalCount: matchingOtherFilters.length,
  };
}
