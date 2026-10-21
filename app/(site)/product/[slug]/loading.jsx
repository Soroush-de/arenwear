// اسکلت صفحه‌ی محصول: تصویر در یک ستون و اطلاعات در ستون دیگر.
export default function ProductLoading() {
  return (
    <div className="page pdp" role="status" aria-live="polite" aria-busy="true">
      <span className="sr">در حال بارگذاری محصول…</span>
      <span className="skel skel-line short" aria-hidden="true" />
      <div className="pdp-grid" aria-hidden="true">
        <span className="skel skel-stage" />
        <div className="info">
          <span className="skel skel-line title" />
          <span className="skel skel-line short" />
          <span className="skel skel-line" />
          <span className="skel skel-line" />
          <span className="skel skel-btn" />
        </div>
      </div>
    </div>
  );
}
