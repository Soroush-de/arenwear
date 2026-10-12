"use client";

import { useEffect, useState } from "react";
import { fa } from "@/lib/format";

// نشانگر دایره‌ای؛ بعد از mount پر می‌شود (بدون وابستگی به اسکرول).
export default function Dial({ label, value }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(value), 250);
    return () => clearTimeout(t);
  }, [value]);
  const R = 30;
  const C = 2 * Math.PI * R;
  return (
    <div className="dial" role="img" aria-label={`${label}: ${fa(value)} از ۱۰۰`}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r={R} className="dial-bg" />
        <circle cx="40" cy="40" r={R} className="dial-fg" strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)} transform="rotate(-90 40 40)" />
      </svg>
      <b>{fa(value)}</b>
      <small>{label}</small>
    </div>
  );
}
