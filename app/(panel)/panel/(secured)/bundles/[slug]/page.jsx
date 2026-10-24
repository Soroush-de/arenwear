import { notFound } from "next/navigation";
import BundleForm from "@/components/panel/bundles/BundleForm";
import { findAnyBundle } from "@/lib/bundle-store";
import { listAllProducts } from "@/lib/product-store";
import { toBundleDraft } from "@/lib/panel/bundle-schema";

export const metadata = { title: "ویرایش ست" };

export default async function PanelEditBundlePage({ params }) {
  const bundle = await findAnyBundle((await params).slug);
  if (!bundle) notFound();

  // key: با رفتن از یک ست به ست دیگر، فرم از نو ساخته شود.
  return <BundleForm key={bundle.slug} mode="edit" initialDraft={toBundleDraft(bundle)} products={await listAllProducts()} />;
}
