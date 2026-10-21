import Branches from "@/components/Branches";
import JsonLd from "@/components/JsonLd";
import { branchesJsonLd } from "@/lib/seo";

export const metadata = { title: "شعبه‌ها", alternates: { canonical: "/stores" } };

export default function StoresPage() {
  return (
    <div className="page">
      <JsonLd data={branchesJsonLd()} />
      <Branches id="stores" title="شعبه‌های آرن" />
    </div>
  );
}
