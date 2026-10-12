import Link from "next/link";
export const metadata = { title: "صفحه پیدا نشد" };
export default function NotFound() {
  return (
    <div className="page">
      <div className="empty"><p>این مسیر را نداریم؛ ولی مسیر دویدن زیاد داریم.</p><Link href="/shop" className="btn">برو به فروشگاه</Link></div>
    </div>
  );
}
