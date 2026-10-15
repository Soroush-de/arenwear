export function paginate(items, requestedPage, pageSize) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, requestedPage), pageCount);
  const startIndex = (page - 1) * pageSize;

  return {
    items: items.slice(startIndex, startIndex + pageSize),
    page,
    pageSize,
    pageCount,
    total,
    firstItemNumber: total === 0 ? 0 : startIndex + 1,
    lastItemNumber: Math.min(startIndex + pageSize, total),
  };
}

export const ELLIPSIS = "ellipsis";

/**
 * شماره‌ی صفحه‌هایی که باید نمایش داده شوند؛ همیشه اولی و آخری، و اطراف صفحه‌ی فعلی.
 * مثال: [1, "ellipsis", 4, 5, 6, "ellipsis", 20]
 */
export function buildPageItems(currentPage, pageCount, siblingCount = 1) {
  const visibleSlots = siblingCount * 2 + 5;
  if (pageCount <= visibleSlots) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const windowStart = Math.max(currentPage - siblingCount, 2);
  const windowEnd = Math.min(currentPage + siblingCount, pageCount - 1);
  const items = [1];

  if (windowStart > 2) items.push(ELLIPSIS);
  for (let page = windowStart; page <= windowEnd; page += 1) items.push(page);
  if (windowEnd < pageCount - 1) items.push(ELLIPSIS);
  items.push(pageCount);

  return items;
}
