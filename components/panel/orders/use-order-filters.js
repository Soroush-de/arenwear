"use client";

import { useCallback, useMemo, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DEFAULT_FILTERS, parseOrderFilters, serializeOrderFilters } from "@/lib/panel/order-filters";

const buildHref = (pathname, filters) => {
  const query = serializeOrderFilters(filters).toString();
  return query ? `${pathname}?${query}` : pathname;
};

/**
 * تنها منبع حقیقتِ فیلترها، خودِ آدرس است. با تغییر فیلتر، صفحه از سرور دوباره ساخته می‌شود.
 * باز و بسته‌شدن سایدبار سفارش فقط آدرس را عوض می‌کند و به سرور نمی‌رود، پس فوری است.
 */
export function useOrderFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const filters = useMemo(() => parseOrderFilters(Object.fromEntries(searchParams)), [searchParams]);

  const updateFilters = useCallback(
    (patch, { keepPage = false } = {}) => {
      const nextFilters = { ...filters, orderId: "", ...patch, ...(keepPage ? {} : { page: 1 }) };
      startTransition(() => router.replace(buildHref(pathname, nextFilters), { scroll: false }));
    },
    [filters, pathname, router],
  );

  const resetFilters = useCallback(() => {
    const { pageSize, sort } = filters;
    startTransition(() =>
      router.replace(buildHref(pathname, { ...DEFAULT_FILTERS, pageSize, sort }), { scroll: false }),
    );
  }, [filters, pathname, router]);

  const setOpenOrderId = useCallback(
    (orderId) => window.history.replaceState(null, "", buildHref(pathname, { ...filters, orderId })),
    [filters, pathname],
  );

  const closeOrder = useCallback(() => setOpenOrderId(""), [setOpenOrderId]);

  return { filters, isPending, updateFilters, resetFilters, openOrder: setOpenOrderId, closeOrder };
}
