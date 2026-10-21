// اسکلت پنل: تیتر، کارت‌های آمار و چند ردیف جدول؛ نوار بالا و ناوبری سر جایشان می‌مانند.
export default function PanelLoading() {
  return (
    <div className="pn-page" role="status" aria-live="polite" aria-busy="true">
      <span className="pn-visually-hidden">در حال بارگذاری…</span>
      <span className="pn-skel pn-skel-title" aria-hidden="true" />
      <div className="pn-skel-stats" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="pn-skel pn-skel-stat" />
        ))}
      </div>
      <div className="pn-card" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="pn-skel pn-skel-row" />
        ))}
      </div>
    </div>
  );
}
