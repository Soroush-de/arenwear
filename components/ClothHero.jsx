"use client";

import { useEffect, useRef, useState } from "react";

// پس‌زمینه‌ی WebGL. تا لود شدن three، گرادیان CSS دیده می‌شود. بدون WebGL2 یا با صرفه‌جویی داده، همان گرادیان می‌ماند.
export default function ClothHero() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hasGL = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
    if (!hasGL || navigator.connection?.saveData) return;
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
