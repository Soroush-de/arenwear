"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ChevronLeft, Database, Layers, Plus, Trash2, TriangleAlert } from "lucide-react";
import { ProductThumb, Toggle } from "@/components/panel/products/ProductBits";
import { deleteBundleAction, setBundlePublishedAction } from "@/app/(panel)/panel/(secured)/bundles/actions";
import { buildBundleView } from "@/lib/bundles";
import { fa, money } from "@/lib/format";

const editHref = (bundle) => `/panel/bundles/${bundle.slug}`;

/** چرا یک ست منتشرشده در سایت دیده نمی‌شود؟ (محصول پنهان یا بی‌صرفه) */
function visibilityNote(bundle, publishedBySlug, productBySlug) {
  if (!bundle.isPublished) return "پنهان از سایت";
  const hidden = bundle.items.map((slug) => productBySlug.get(slug)).filter((product) => !product || !product.isPublished);
  if (hidden.length > 0) return `${fa(hidden.length)} محصول پنهان یا حذف شده؛ ست در سایت دیده نمی‌شود`;
  if (!buildBundleView(bundle, publishedBySlug)) return "تخفیف صرفه‌ای ندارد؛ ست در سایت دیده نمی‌شود";
  return null;
}

export default function BundlesWorkspace({ bundles, products, storageKind }) {
  const [isSaving, startSaving] = useTransition();

  const { productBySlug, publishedBySlug } = useMemo(
    () => ({
      productBySlug: new Map(products.map((product) => [product.slug, product])),
      publishedBySlug: new Map(products.filter((product) => product.isPublished).map((product) => [product.slug, product])),
    }),
    [products],
  );

  function run(successText, action, ...args) {
    startSaving(async () => {
      const result = await action(...args);
      if (result.ok) toast.success(successText, { id: "bundle-action" });
      else toast.error(result.message, { id: "bundle-action" });
    });
  }

  function remove(bundle) {
    if (window.confirm(`ست «${bundle.name}» برای همیشه حذف شود؟ محصول‌های داخلش دست نمی‌خورند.`)) run("ست حذف شد.", deleteBundleAction, bundle.slug);
  }

  return (
    <div className="pn-page">
      <header className="pn-page-head pn-head-row">
        <div>
          <h1>ست‌ها</h1>
          <p>چند محصول را با یک درصد تخفیف در یک ست بگذار. ست در صفحه‌ی «ست‌ها»، صفحه‌ی هر محصولِ داخلش و کارت محصول‌ها دیده می‌شود.</p>
        </div>
        <Link href="/panel/bundles/new" className="pn-button">
          <Plus size={18} aria-hidden="true" />
          ست جدید
        </Link>
      </header>

      {storageKind === "memory" && (
        <p className="pn-banner" role="status">
          <Database size={16} aria-hidden="true" />
          Redis وصل نیست؛ تغییر ست‌ها فعلاً در حافظه‌ی موقت می‌ماند و با ری‌استارت به حالت اولیه برمی‌گردد.
        </p>
      )}

      <section className="pn-card pn-results" data-pending={isSaving ? "true" : undefined}>
        {bundles.length === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-icon">
              <Layers size={28} aria-hidden="true" />
            </span>
            <h2>هنوز ستی نساخته‌ای</h2>
            <p>اولین ست را بساز تا مشتری‌ها محصول‌ها را یک‌جا و ارزان‌تر بخرند.</p>
          </div>
        ) : (
          <ul className="pn-bundle-list">
            {bundles.map((bundle) => {
              const items = bundle.items.map((slug) => productBySlug.get(slug)).filter(Boolean);
              const listTotal = items.reduce((sum, product) => sum + product.price, 0);
              const note = visibilityNote(bundle, publishedBySlug, productBySlug);
              return (
                <li key={bundle.slug} className="pn-bundle-row">
                  <Link href={editHref(bundle)} className="pn-bundle-main">
                    <span className="pn-bundle-thumbs">
                      {items.slice(0, 4).map((product) => (
                        <ProductThumb key={product.slug} product={product} />
                      ))}
                    </span>
                    <span className="pn-customer-text">
                      <strong>{bundle.name}</strong>
                      <small>
                        {fa(bundle.items.length)} محصول · {fa(bundle.discount)}٪ تخفیف · جمع بدون تخفیف {money(listTotal)} تومان
                      </small>
                    </span>
                    <ChevronLeft size={18} aria-hidden="true" />
                  </Link>
                  {note && (
                    <p className="pn-bundle-note" role="status">
                      <TriangleAlert size={14} aria-hidden="true" />
                      {note}
                    </p>
                  )}
                  <div className="pn-bundle-actions">
                    <Toggle checked={bundle.isPublished} disabled={isSaving} label={`نمایش «${bundle.name}» در سایت`} onChange={(value) => run(value ? "ست در سایت نمایش داده می‌شود." : "ست از سایت پنهان شد.", setBundlePublishedAction, bundle.slug, value)} />
                    <button type="button" className="pn-button" data-variant="ghost" disabled={isSaving} onClick={() => remove(bundle)}>
                      <Trash2 size={16} aria-hidden="true" />
                      حذف
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
