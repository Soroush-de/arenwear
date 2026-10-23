"use client";

import { useEffect, useRef, useState } from "react";

// دستگاه ضعیف یا اینترنت کند: WebGL بارگذاری نمی‌شود و همان گرادیان CSS هیرو می‌ماند.
// deviceMemory فقط در Chromium هست؛ در مرورگرهای دیگر undefined است و شرط رد می‌شود.
const isConstrainedDevice = () => {
  const connection = navigator.connection;
  const memoryGb = navigator.deviceMemory;
  const cores = navigator.hardwareConcurrency;
  return (
    Boolean(connection?.saveData) ||
    /(^|-)2g$/.test(connection?.effectiveType || "") ||
    (memoryGb !== undefined && memoryGb <= 2) ||
    (cores !== undefined && cores <= 2)
  );
};

// پس‌زمینه‌ی WebGL. تا لود شدن three، گرادیان CSS دیده می‌شود. بدون WebGL2، با صرفه‌جویی داده یا روی دستگاه ضعیف، همان گرادیان می‌ماند.
// اگر صحنه کند اجرا شود، خودش روی آخرین فریم می‌ایستد (onSlow در cloth-scene).
export default function ClothHero() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // هالووین: پارچه‌ی سه‌بعدی نمی‌آید؛ فقط گرادیان بنفش، ماه و تزئین‌های متحرک (SeasonDecor) دیده می‌شوند.
    // روز دختر هم همین‌طور: گرادیان صورتی و گل‌های متحرک.
    const season = document.documentElement.dataset.season;
    if (season === "halloween" || season === "daughter") return;
    const hasGL = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
    if (!hasGL || isConstrainedDevice()) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dispose = () => {};
    let cancelled = false;
    const run = () =>
      import("./cloth-scene")
        .then((m) => {
          if (cancelled) return;
          dispose = m.createClothScene(el, { staticFrame: reduced });
          setReady(true);
        })
        .catch(() => {});
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
    idle(run);
    return () => { cancelled = true; dispose(); };
  }, []);

  return <div ref={ref} className={`cloth${ready ? " is-ready" : ""}`} aria-hidden="true" />;
}
