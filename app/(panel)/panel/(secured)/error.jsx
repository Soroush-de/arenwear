"use client";

import { useEffect } from "react";

// خطای غیرمنتظره در یکی از صفحه‌های پنل؛ نوار بالا و ناوبری باقی می‌مانند.
export default function PanelError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="pn-page">
      <div className="pn-card pn-error" role="alert">
        <h2>این بخش بارگذاری نشد</h2>
        <p>مشکلی پیش آمد. دوباره امتحان کن؛ اگر ادامه داشت، آخرین کاری که می‌کردی را به مدیر سایت بگو.</p>
        <div className="pn-error-actions">
          <button type="button" className="pn-button" onClick={reset}>
            تلاش دوباره
          </button>
          <a href="/panel" className="pn-button" data-variant="ghost">
            برگشت به سفارش‌ها
          </a>
        </div>
        {error?.digest && (
          <small className="pn-muted-text" dir="ltr">
            {error.digest}
          </small>
        )}
      </div>
    </div>
  );
}
