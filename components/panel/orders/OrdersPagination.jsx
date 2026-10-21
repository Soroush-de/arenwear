import { ChevronLeft, ChevronRight } from "lucide-react";
import FilterSelect from "./FilterSelect";
import { PAGE_SIZES } from "@/lib/panel/order-filters";
import { ELLIPSIS, buildPageItems } from "@/lib/panel/order-pagination";
import { fa } from "@/lib/format";

const PAGE_SIZE_OPTIONS = PAGE_SIZES.map((size) => ({ id: String(size), label: fa(size) }));

// در راست‌به‌چپ، «قبلی» به راست و «بعدی» به چپ اشاره می‌کند.
export default function OrdersPagination({ pagination, onPageChange, onPageSizeChange, itemLabel = "سفارش" }) {
  const { page, pageCount, pageSize, total, firstItemNumber, lastItemNumber } = pagination;
  const pageItems = buildPageItems(page, pageCount);

  return (
    <div className="pn-pagination">
      <p className="pn-pagination-summary">
        نمایش <strong>{fa(firstItemNumber)}</strong> تا <strong>{fa(lastItemNumber)}</strong> از{" "}
        <strong>{fa(total)}</strong> {itemLabel}
      </p>

      <nav className="pn-pages" aria-label="صفحه‌بندی">
        <button
          type="button"
          className="pn-page-button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="صفحه‌ی قبل"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>

        <span className="pn-pages-compact" aria-live="polite">
          صفحه‌ی <strong>{fa(page)}</strong> از {fa(pageCount)}
        </span>

        {pageItems.map((item, index) =>
          item === ELLIPSIS ? (
            <span key={`${ELLIPSIS}-${index}`} className="pn-page-gap pn-page-number" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className="pn-page-button pn-page-number"
              aria-current={item === page ? "page" : undefined}
              aria-label={`صفحه‌ی ${fa(item)}`}
              onClick={() => onPageChange(item)}
            >
              {fa(item)}
            </button>
          ),
        )}

        <button
          type="button"
          className="pn-page-button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="صفحه‌ی بعد"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
      </nav>

      <FilterSelect
        label="تعداد در صفحه"
        className="pn-page-size"
        value={String(pageSize)}
        options={PAGE_SIZE_OPTIONS}
        onChange={(size) => onPageSizeChange(Number(size))}
      />
    </div>
  );
}
