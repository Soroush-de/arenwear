import Link from "next/link";
import "./globals.css";
import SiteShell from "@/components/SiteShell";

export const metadata = { title: "صفحه پیدا نشد" };

export default function NotFound() {
  return (
    <SiteShell>
      <div className="page">
        <div className="empty">
          <p>این مسیر را نداریم؛ ولی مسیر دویدن زیاد داریم.</p>
          <Link href="/shop" className="btn">
            برو به فروشگاه
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
