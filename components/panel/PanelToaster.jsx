"use client";

import { Toaster } from "react-hot-toast";

// رنگ‌ها از توکن‌های پنل می‌آیند (روی html تعریف شده‌اند)، پس با حالت تیره و روشن پنل خودکار عوض می‌شوند.
const BASE_STYLE = {
  background: "var(--pn-surface-raised)",
  color: "var(--pn-text)",
  border: "1px solid var(--pn-border)",
  borderRadius: "14px",
  boxShadow: "0 12px 32px rgba(0, 0, 0, 0.25)",
  padding: "12px 16px",
  maxWidth: "min(92vw, 440px)",
  fontFamily: "inherit",
  fontSize: "14px",
  lineHeight: 1.7,
  direction: "rtl",
};

export default function PanelToaster() {
  return (
    <Toaster
      position="bottom-center"
      gutter={10}
      containerStyle={{ bottom: 24 }}
      toastOptions={{
        duration: 3500,
        style: BASE_STYLE,
        success: { iconTheme: { primary: "var(--pn-tone-success)", secondary: "var(--pn-surface)" } },
        error: { duration: 6000, iconTheme: { primary: "var(--pn-tone-danger)", secondary: "var(--pn-surface)" } },
      }}
    />
  );
}
