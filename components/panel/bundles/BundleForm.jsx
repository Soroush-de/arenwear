"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ExternalLink, Save, Search, TriangleAlert, X } from "lucide-react";
import { Toggle, ProductThumb } from "@/components/panel/products/ProductBits";
import { saveBundleAction } from "@/app/(panel)/panel/(secured)/bundles/actions";
import { BUNDLE_LIMITS, bundleItemPrice } from "@/lib/bundles";
import { categoryLabel } from "@/lib/products";
import { normalizeSearchText } from "@/lib/panel/order-filters";
import { fa, money, toEn } from "@/lib/format";

const { maxItems } = BUNDLE_LIMITS;

function Field({ label, hint, error, children }) {
  return (
    <div className="pn-field" data-invalid={error ? "true" : undefined}>
      <span className="pn-field-label">{label}</span>
      {children}
      {error ? <small className="pn-field-error" role="alert">{error}</small> : hint && <small className="pn-field-hint">{hint}</small>}
    </div>
  );
}

export default function BundleForm({ mode, initialDraft, products }) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [search, setSearch] = useState("");
  const [isSaving, startSaving] = useTransition();

  const set = (patch) => setDraft((current) => ({ ...current, ...patch }));
  const productBySlug = useMemo(() => new Map(products.map((product) => [product.slug, product])), [products]);

  useEffect(() => {
    document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [errors]);

  const selected = draft.items.map((slug) => productBySlug.get(slug)).filter(Boolean);
  const discount = Number(toEn(String(draft.discount)).replace(/[٪%\s]/g, "")) || 0;
  const listTotal = selected.reduce((sum, product) => sum + product.price, 0);
  const total = selected.reduce((sum, product) => sum + bundleItemPrice(product.price, discount), 0);

  const visible = useMemo(() => {
    const query = normalizeSearchText(search);
    return products.filter((product) => !query || normalizeSearchText(`${product.name} ${product.slug}`).includes(query));
  }, [products, search]);

  const toggleItem = (slug) => {
    if (draft.items.includes(slug)) return set({ items: draft.items.filter((entry) => entry !== slug) });
    if (draft.items.length >= maxItems) return setErrors({ items: `حداکثر ${fa(maxItems)} محصول می‌شود انتخاب کرد.` });
    setErrors({});
    set({ items: [...draft.items, slug] });
  };

  function save(event) {
    event.preventDefault();
    setFeedback(null);
    startSaving(async () => {
      const result = await saveBundleAction(draft, mode);
      if (!result.ok) {
        setErrors(result.errors ?? {});
        setFeedback({ isError: true, text: result.message });
        return;
      }
      setErrors({});
      if (isEdit) setFeedback({ isError: false, text: "تغییرها ذخیره شد و روی سایت اعمال شد." });
      else router.replace(`/panel/bundles/${result.slug}`);
    });
  }

  return (
    <form className="pn-page pn-product-form" onSubmit={save} noValidate>
      <Link href="/panel/bundles" className="pn-back">
        <ArrowRight size={16} aria-hidden="true" /> همه‌ی ست‌ها
      </Link>

      <header className="pn-page-head">
        <h1>{isEdit ? draft.name || "ویرایش ست" : "ست جدید"}</h1>
        <p>{isEdit ? "تغییرها بعد از ذخیره فوراً روی سایت دیده می‌شود." : `چند محصول (تا ${fa(maxItems)} تا) انتخاب کن و درصد تخفیف را بگذار.`}</p>
      </header>

      <section className="pn-card pn-form-card">
        <h2>اطلاعات ست</h2>
        <div className="pn-form-grid">
          <Field label="نام ست" error={errors.name}>
            <input className="pn-input" value={draft.name} onChange={(event) => set({ name: event.target.value })} placeholder="مثلاً ست دویدن مردانه" autoComplete="off" />
          </Field>
          <Field label="شناسه‌ی آدرس (لاتین)" error={errors.slug} hint={isEdit ? "بعد از ساخت قابل تغییر نیست." : "در لینک ست می‌آید."}>
            <input className="pn-input" dir="ltr" value={draft.slug} disabled={isEdit} onChange={(event) => set({ slug: event.target.value.toLowerCase().trim() })} placeholder="run-set-men" autoComplete="off" />
          </Field>
        </div>
        <Field label="توضیح کوتاه (اختیاری)" error={errors.tagline} hint="یک جمله‌ی ترغیب‌کننده زیر نام ست.">
          <input className="pn-input" value={draft.tagline} onChange={(event) => set({ tagline: event.target.value })} placeholder="از کفش تا جوراب؛ همه‌چیز برای صبح‌های دویدن." autoComplete="off" />
        </Field>
      </section>

      <section className="pn-card pn-form-card">
        <h2>محصول‌های ست</h2>
        <div className="pn-field" data-invalid={errors.items ? "true" : undefined}>
          <span className="pn-field-label">
            انتخاب‌شده: {fa(draft.items.length)} از {fa(maxItems)}
          </span>
          {selected.length > 0 && (
            <ul className="pn-picked">
              {selected.map((product) => (
                <li key={product.slug}>
                  <ProductThumb product={product} />
                  <span className="pn-customer-text">
                    <strong>{product.name}</strong>
                    <small>{money(product.price)} تومان</small>
                  </span>
                  <button type="button" className="pn-picker-remove" aria-label={`برداشتن ${product.name}`} onClick={() => toggleItem(product.slug)}>
                    <X size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {errors.items && <small className="pn-field-error" role="alert">{errors.items}</small>}
        </div>

        <label className="pn-search">
          <span className="pn-field-label">افزودن محصول</span>
          <span className="pn-search-box">
            <Search size={18} aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="نام یا شناسه‌ی محصول…" />
          </span>
        </label>
        <ul className="pn-picker" aria-label="محصول‌ها">
          {visible.map((product) => {
            const on = draft.items.includes(product.slug);
            return (
              <li key={product.slug}>
                <button type="button" aria-pressed={on} onClick={() => toggleItem(product.slug)}>
                  <ProductThumb product={product} />
                  <span className="pn-customer-text">
                    <strong>{product.name}</strong>
                    <small>
                      {categoryLabel(product.category)} · {money(product.price)} تومان{product.isPublished ? "" : " · پنهان"}
                    </small>
                  </span>
                  <span className="pn-picker-state">{on ? <Check size={16} aria-hidden="true" /> : "افزودن"}</span>
                </button>
              </li>
            );
          })}
          {visible.length === 0 && <li className="pn-muted-text">محصولی پیدا نشد.</li>}
        </ul>
      </section>

      <section className="pn-card pn-form-card">
        <h2>تخفیف</h2>
        <div className="pn-form-grid">
          <Field label={`درصد تخفیف ست (${fa(BUNDLE_LIMITS.minDiscount)} تا ${fa(BUNDLE_LIMITS.maxDiscount)})`} error={errors.discount}>
            <input className="pn-input" dir="ltr" inputMode="numeric" value={draft.discount} onChange={(event) => set({ discount: event.target.value })} placeholder="10" autoComplete="off" />
          </Field>
          <div className="pn-bundle-preview" aria-live="polite">
            <span className="pn-field-label">پیش‌نمایش قیمت</span>
            {selected.length >= 2 && discount > 0 ? (
              <p>
                <strong>{money(total)} تومان</strong> <s>{money(listTotal)}</s>
                <small>مشتری {money(listTotal - total)} تومان صرفه‌جویی می‌کند. قیمت هر قلم به هزار تومان گرد می‌شود.</small>
              </p>
            ) : (
              <p className="pn-muted-text">حداقل دو محصول و درصد تخفیف را وارد کن.</p>
            )}
          </div>
        </div>
      </section>

      <section className="pn-card pn-form-card pn-publish-row">
        <div>
          <h2>نمایش در سایت</h2>
          <p className="pn-muted-text">{draft.isPublished ? "این ست در سایت دیده می‌شود (اگر همه‌ی محصول‌هایش منتشر باشند)." : "پنهان است؛ مشتری آن را نمی‌بیند."}</p>
        </div>
        <Toggle checked={draft.isPublished} onChange={(isPublished) => set({ isPublished })} label="نمایش ست در سایت" />
      </section>

      <div className="pn-form-actions">
        {feedback && (
          <p className="pn-feedback" data-error={feedback.isError ? "true" : undefined} role="status">
            {feedback.isError ? <TriangleAlert size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
            {feedback.text}
          </p>
        )}
        <div className="pn-form-buttons">
          {isEdit && draft.isPublished && (
            // لینک معمولی: پنل و سایت استایل جدا دارند و باید بارگذاری کامل شوند.
            <a href={`/bundles#${draft.slug}`} className="pn-button" data-variant="ghost" target="_blank" rel="noreferrer">
              <ExternalLink size={16} aria-hidden="true" />
              دیدن در سایت
            </a>
          )}
          <button type="submit" className="pn-button" disabled={isSaving}>
            <Save size={18} aria-hidden="true" />
            {isSaving ? "در حال ذخیره…" : isEdit ? "ذخیره‌ی تغییرها" : "ساخت ست"}
          </button>
        </div>
      </div>
    </form>
  );
}
