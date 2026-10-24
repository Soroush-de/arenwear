"use client";

import { createContext, useContext } from "react";

// نقشه‌ی سبک «محصول ← ست‌ها»؛ کارت محصول از اینجا می‌فهمد نشان «ست» بگیرد یا نه، بدون اینکه هیچ صفحه‌ای مجبور باشد چیزی پاس بدهد.
const BundleIndexCtx = createContext({});

export function BundleIndexProvider({ index, children }) {
  return <BundleIndexCtx.Provider value={index}>{children}</BundleIndexCtx.Provider>;
}

export const useBundlesOf = (slug) => useContext(BundleIndexCtx)[slug] ?? null;
