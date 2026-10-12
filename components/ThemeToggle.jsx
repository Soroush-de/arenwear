"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Moon, Sun } from "lucide-react";

const KEY = "aren-theme";

const META = {
  dark: "#0b0b0c",
  light: "#f7f5f0",
};

function applyTheme(next) {
  document.documentElement.dataset.theme = next;

  try {
    localStorage.setItem(KEY, next);
  } catch {}

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", META[next]);
}

function switchTheme(next, x, y) {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (!document.startViewTransition || reduceMotion) {
    root.classList.add("theme-fade");
    applyTheme(next);

    setTimeout(() => {
      root.classList.remove("theme-fade");
    }, 500);

    return;
  }

  root.classList.add("theme-vt");

  const transition = document.startViewTransition(() => {
    applyTheme(next);
  });

  transition.ready
    .then(() => {
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 650,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});

  transition.finished.finally(() => {
    root.classList.remove("theme-vt");
  });
}

export function useTheme() {
  const [theme, setTheme] = useState("dark");
  const ref = useRef(null);

  useEffect(() => {
    setTheme(
      document.documentElement.dataset.theme === "light" ? "light" : "dark",
    );
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    const rect = ref.current?.getBoundingClientRect();

    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;

    const y = rect ? rect.top + rect.height / 2 : 0;

    switchTheme(next, x, y);
    setTheme(next);
  };

  return { theme, toggle, ref };
}

export function ThemeIcon({ theme }) {
  return theme === "dark" ? (
    <Sun className="theme-ico" size={20} strokeWidth={2} aria-hidden="true" />
  ) : (
    <Moon className="theme-ico" size={20} strokeWidth={2} aria-hidden="true" />
  );
}

export default function ThemeToggle() {
  const { theme, toggle, ref } = useTheme();

  return (
    <Button
      ref={ref}
      isIconOnly
      variant="ghost"
      className="theme-btn"
      onPress={toggle}
      aria-label={
        theme === "dark" ? "تغییر به پوسته‌ی روشن" : "تغییر به پوسته‌ی تیره"
      }
    >
      <ThemeIcon theme={theme} />
    </Button>
  );
}
