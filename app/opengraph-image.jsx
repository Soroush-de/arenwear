import { ImageResponse } from "next/og";

// تصویر پیش‌نمایش لینک (واتس‌اپ، تلگرام، اینستاگرام) برای صفحه‌هایی که تصویر خودشان را ندارند.
// فونت فارسی بارگذاری نمی‌شود، پس فقط متن لاتین دارد.
export const alt = "Aren Wear: MOVE & OUTRUN";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b0c",
          color: "#f3f1ec",
        }}
      >
        <div style={{ display: "flex", fontSize: 132, fontWeight: 800, letterSpacing: 8 }}>AREN WEAR</div>
        <div style={{ display: "flex", marginTop: 20, fontSize: 40, letterSpacing: 14, color: "#d4ff3a" }}>MOVE & OUTRUN</div>
      </div>
    ),
    size,
  );
}
