"use client";

import { useEffect } from "react";
import Link from "next/link";

// خطای غیرمنتظره‌ی یک صفحه‌ی فروشگاه؛ هدر و فوتر سر جایشان می‌مانند.
export default function SiteError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="page">
      <div className="empty" role="alert">
        <h1>این صفحه بارگذاری نشد</h1>
        <p>مشکلی پیش آمد و صفحه کامل نشد. دوباره امتحان کن؛ اگر درست نشد، چند دقیقه‌ی دیگر سر بزن.</p>
        <div className="empty-actions">
          <button type="button" className="btn" onClick={reset}>
            تلاش دوباره
          </button>
          <Link href="/shop" className="btn ghost">
            برو به فروشگاه
          </Link>
        </div>
        {error?.digest && (
          <small className="muted" dir="ltr">
            {error.digest}
          </small>
        )}
      </div>
    </div>
  );
}
