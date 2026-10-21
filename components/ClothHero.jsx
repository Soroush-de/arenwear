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
    const hasGL = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
    if (!hasGL || isConstrainedDevice()) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dispose = () => {};
    let cancelled = false;
    const run = () =>
      import("./cloth-scene")
        .then((m) => {
          if (cancelled) return;
          const halloween = document.documentElement.dataset.season === "halloween";
          dispose = m.createClothScene(el, { staticFrame: reduced, colors: halloween ? { c1: 0xff6a10, c2: 0x3a1a66 } : undefined });
          setReady(true);
        })
        .catch(() => {});
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
    idle(run);
    return () => { cancelled = true; dispose(); };
  }, []);

  return <div ref={ref} className={`cloth${ready ? " is-ready" : ""}`} aria-hidden="true" />;
}
