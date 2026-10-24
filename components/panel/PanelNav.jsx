"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ClipboardList, Layers, Palette, Shirt, Users } from "lucide-react";

const NAV_ITEMS = [
  { href: "/panel", label: "سفارش‌ها", Icon: ClipboardList, match: (path) => path === "/panel" },
  { href: "/panel/analytics", label: "تحلیل فروش", Icon: BarChart3, match: (path) => path.startsWith("/panel/analytics") },
  { href: "/panel/customers", label: "مشتری‌ها", Icon: Users, match: (path) => path.startsWith("/panel/customers") },
  { href: "/panel/products", label: "محصول‌ها", Icon: Shirt, match: (path) => path.startsWith("/panel/products") },
  { href: "/panel/bundles", label: "ست‌ها", Icon: Layers, match: (path) => path.startsWith("/panel/bundles") },
  { href: "/panel/theme", label: "تم سایت", Icon: Palette, match: (path) => path.startsWith("/panel/theme") },
];

export default function PanelNav() {
  const pathname = usePathname();

  return (
    <nav className="pn-nav" aria-label="بخش‌های پنل">
      <div className="pn-nav-inner">
        {NAV_ITEMS.map(({ href, label, Icon, match }) => (
          <Link key={href} href={href} className="pn-nav-link" aria-current={match(pathname) ? "page" : undefined}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
