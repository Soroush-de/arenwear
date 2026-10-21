// نمایش موقت تا صفحه‌ی بعدی آماده شود (برای همه‌ی صفحه‌های فروشگاه که loading اختصاصی ندارند).
export default function Loading() {
  return (
    <div className="page" role="status" aria-live="polite" aria-busy="true">
      <span className="sr">در حال بارگذاری…</span>
      <span className="skel skel-line title" aria-hidden="true" />
      <span className="skel skel-line" aria-hidden="true" />
      <span className="skel skel-line" aria-hidden="true" />
      <span className="skel skel-line short" aria-hidden="true" />
    </div>
  );
}
