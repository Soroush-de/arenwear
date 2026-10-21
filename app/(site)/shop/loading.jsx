// اسکلت فروشگاه: همان شبکه‌ی کارت محصول، تا بعد از بارگذاری چیدمان نپرد.
export default function ShopLoading() {
  return (
    <div className="page" role="status" aria-live="polite" aria-busy="true">
      <span className="sr">در حال بارگذاری محصولات…</span>
      <span className="skel skel-line title" aria-hidden="true" />
      <div className="skel-chips" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="skel skel-chip" />
        ))}
      </div>
      <div className="grid" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="skel-card">
            <span className="skel skel-tile" />
            <span className="skel skel-line" />
            <span className="skel skel-line short" />
          </div>
        ))}
      </div>
    </div>
  );
}
