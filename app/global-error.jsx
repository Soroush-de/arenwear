"use client";

import "./globals.css";

// آخرین خط دفاع: وقتی خود layout اصلی خطا بدهد. باید html و body خودش را بسازد.
export default function GlobalError({ reset }) {
  return (
    <html lang="fa" dir="rtl" data-theme="dark">
      <body>
        <div className="page">
          <div className="empty" role="alert">
            <h1>سایت الان باز نشد</h1>
            <p>مشکلی از سمت ما پیش آمد. صفحه را دوباره بارگذاری کن؛ اگر درست نشد، چند دقیقه‌ی دیگر سر بزن.</p>
            <div className="empty-actions">
              <button type="button" className="btn" onClick={reset}>
                تلاش دوباره
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
