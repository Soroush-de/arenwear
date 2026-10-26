"use client";

import { I18nProvider } from "react-aria-components";

// بدون این، کامپوننت‌های هیرو یو‌آی (Select، DatePicker، منوها) زبان مرورگر (انگلیسی) را می‌گیرند و
// جهتشان LTR می‌شود: فلش و تیک برعکس، لیست باز‌شده به لبه‌ی اشتباه چسبیده. بخش تاریخ برای تقویم شمسی
// خودش جداگانه locale می‌گذارد و این را بازنویسی می‌کند.
export default function PanelLocale({ children }) {
  return <I18nProvider locale="fa-IR">{children}</I18nProvider>;
}
