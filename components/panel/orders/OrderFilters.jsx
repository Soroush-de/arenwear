"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, FilterX, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@heroui/react";
import FilterSelect from "./FilterSelect";
import DateRangeFilter from "./DateRangeFilter";
import { ALL, ORDER_SORTS, PRICE_RANGES } from "@/lib/panel/order-filters";
import { SHIPPING_METHODS } from "@/lib/panel/shipping-methods";
import { fa } from "@/lib/format";

const SEARCH_DEBOUNCE_MS = 350;

const withAllOption = (options) => [{ id: ALL, label: "همه" }, ...options];

/** جستجو با تأخیر کوتاه به آدرس می‌رود تا با هر حرف، صفحه از سرور ساخته نشود. */
function useDebouncedSearch(committedSearch, onCommit) {
  const [draft, setDraft] = useState(committedSearch);
  const lastCommittedRef = useRef(committedSearch);

  useEffect(() => {
    // تغییر از بیرون (مثلاً «پاک‌کردن فیلترها») باید در کادر جستجو هم دیده شود.
    if (committedSearch !== lastCommittedRef.current) {
      lastCommittedRef.current = committedSearch;
      setDraft(committedSearch);
    }
  }, [committedSearch]);

  useEffect(() => {
    const trimmedDraft = draft.trim();
    if (trimmedDraft === lastCommittedRef.current) return undefined;

    const timerId = setTimeout(() => {
      lastCommittedRef.current = trimmedDraft;
      onCommit(trimmedDraft);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timerId);
  }, [draft, onCommit]);

  return [draft, setDraft];
}

export default function OrderFilters({ filters, cities, activeFilterCount, onChange, onReset }) {
  const [searchDraft, setSearchDraft] = useDebouncedSearch(filters.search, (search) => onChange({ search }));
  // روی موبایل فقط جستجو دیده می‌شود و بقیه‌ی فیلترها پشت یک دکمه‌اند؛ روی دسکتاپ همیشه باز است.
  const [isExpanded, setIsExpanded] = useState(false);
  const extraFilterCount = Math.max(activeFilterCount - (filters.search ? 1 : 0), 0);

  return (
    <section className="pn-card pn-filters" aria-label="فیلتر سفارش‌ها" data-expanded={isExpanded ? "true" : "false"}>
      <div className="pn-filters-grid" id="pn-filters-extra">
        <label className="pn-search">
          <span className="pn-field-label">جستجو</span>
          <span className="pn-search-box">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder="کد سفارش، نام یا موبایل مشتری…"
              enterKeyHint="search"
            />
            {searchDraft && (
              <button type="button" className="pn-search-clear" onClick={() => setSearchDraft("")} aria-label="پاک‌کردن جستجو">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </span>
        </label>

        <button
          type="button"
          className="pn-filters-toggle"
          aria-expanded={isExpanded}
          aria-controls="pn-filters-extra"
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          <span>فیلتر تاریخ، ارسال، شهر و مبلغ</span>
          {extraFilterCount > 0 && <span className="pn-filters-toggle-count">{fa(extraFilterCount)}</span>}
          <ChevronDown size={18} className="pn-filters-toggle-chevron" aria-hidden="true" />
        </button>

        <DateRangeFilter
          dateFrom={filters.dateFrom}
          dateTo={filters.dateTo}
          onChange={(range) => onChange(range)}
        />

        <FilterSelect
          label="نوع ارسال"
          value={filters.shippingMethod}
          options={withAllOption(SHIPPING_METHODS)}
          onChange={(shippingMethod) => onChange({ shippingMethod })}
        />

        <FilterSelect
          label="شهر"
          value={filters.city}
          options={withAllOption(cities.map((city) => ({ id: city, label: city })))}
          onChange={(city) => onChange({ city })}
        />

        <FilterSelect
          label="مبلغ سفارش"
          value={filters.priceRange}
          options={withAllOption(PRICE_RANGES)}
          onChange={(priceRange) => onChange({ priceRange })}
        />

        <FilterSelect
          label="مرتب‌سازی"
          value={filters.sort}
          options={ORDER_SORTS}
          onChange={(sort) => onChange({ sort })}
        />
      </div>

      {activeFilterCount > 0 && (
        <div className="pn-filters-footer">
          <span>{fa(activeFilterCount)} فیلتر فعال است</span>
          <Button variant="ghost" className="pn-reset" onPress={onReset}>
            <FilterX size={16} aria-hidden="true" />
            پاک‌کردن همه‌ی فیلترها
          </Button>
        </div>
      )}
    </section>
  );
}
