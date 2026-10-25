"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { TextArea } from "@heroui/react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowRight, ExternalLink, Save } from "lucide-react";
import FilterSelect from "@/components/panel/orders/FilterSelect";
import { Toggle } from "./ProductBits";
import ProductImages from "./ProductImages";
import { saveProductAction } from "@/app/(panel)/panel/(secured)/products/actions";
import { ACTIVITIES, CATEGORIES, COLORS, GENDER_OPTIONS, STAT_FIELDS, TAG_OPTIONS, sizePool } from "@/lib/panel/product-options";
import { sizesFor } from "@/lib/products";
import { MAX_COLOR_IMAGES } from "@/lib/product-images";
import { fa, money, toEn } from "@/lib/format";

const toggleItem = (list, item) => (list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item]);
const sameSet = (a, b) => a.length === b.length && a.every((item) => b.includes(item));
const parsePrice = (text) => Number(toEn(String(text ?? "")).replace(/[,٬،\s]/g, "")) || 0;

function Field({ label, hint, error, children, className = "" }) {
  return (
    <div className={`pn-field ${className}`} data-invalid={error ? "true" : undefined}>
      <span className="pn-field-label">{label}</span>
      {children}
      {error ? <small className="pn-field-error" role="alert">{error}</small> : hint && <small className="pn-field-hint">{hint}</small>}
    </div>
  );
}

function ChipGroup({ legend, items, selected, onToggle, error, renderLead }) {
  return (
    <fieldset className="pn-chip-group" data-invalid={error ? "true" : undefined}>
      <legend className="pn-field-label">{legend}</legend>
      <div>
        {items.map((item) => (
          <button key={item.id} type="button" className="pn-chip" aria-pressed={selected.includes(item.id)} onClick={() => onToggle(item.id)}>
            {renderLead?.(item)}
            {item.label}
          </button>
        ))}
      </div>
      {error && <small className="pn-field-error" role="alert">{error}</small>}
    </fieldset>
  );
}

/** هر سایز سه حالت دارد: نداریم / موجود / ناموجود. */
function SizeStock({ category, draft, onChange, error }) {
  const pool = sizePool(category);
  const stateOf = (size) => (!draft.sizes.includes(size) ? "off" : draft.soldOut.includes(size) ? "out" : "in");

  function setState(size, state) {
    onChange({
      sizes: state === "off" ? draft.sizes.filter((entry) => entry !== size) : draft.sizes.includes(size) ? draft.sizes : [...draft.sizes, size],
      soldOut: state === "out" ? [...new Set([...draft.soldOut, size])] : draft.soldOut.filter((entry) => entry !== size),
    });
  }

  return (
    <fieldset className="pn-size-grid" data-invalid={error ? "true" : undefined}>
      <legend className="pn-field-label">سایز و موجودی</legend>
      {pool.map((size) => (
        <div key={size} className="pn-size-row" data-state={stateOf(size)}>
          <strong dir="ltr">{size}</strong>
          <div role="group" aria-label={`وضعیت سایز ${size}`}>
            {[
              ["off", "ندارد"],
              ["in", "موجود"],
              ["out", "ناموجود"],
            ].map(([state, label]) => (
              <button key={state} type="button" aria-pressed={stateOf(size) === state} data-state={state} onClick={() => setState(size, state)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      ))}
      {error && <small className="pn-field-error" role="alert">{error}</small>}
    </fieldset>
  );
}

export default function ProductForm({ mode, initialDraft }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialDraft);
  const [errors, setErrors] = useState({});
  const [isSaving, startSaving] = useTransition();
  const isEdit = mode === "edit";

  const set = (patch) => setDraft((current) => ({ ...current, ...patch }));

  // اگر سایزها هنوز همان پیش‌فرضِ دسته/جنسیتِ قبلی بود، با عوض‌شدنشان هماهنگ می‌شود.
  function changeCategory(category) {
    set({ category, sizes: sizesFor(category, draft.gender), soldOut: [] });
  }
  function changeGender(gender) {
    const wasDefault = sameSet(draft.sizes, sizesFor(draft.category, draft.gender));
    set(wasDefault ? { gender, sizes: sizesFor(draft.category, gender), soldOut: [] } : { gender });
  }

  useEffect(() => {
    document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [errors]);

  function save(event) {
    event.preventDefault();
    startSaving(async () => {
      const result = await saveProductAction(draft, mode);
      if (!result.ok) {
        setErrors(result.errors ?? {});
        toast.error(result.message, { id: "product-save" });
        return;
      }
      setErrors({});
      toast.success(isEdit ? "تغییرها ذخیره شد و روی سایت اعمال شد." : "محصول ساخته شد.", { id: "product-save" });
      if (!isEdit) router.replace(`/panel/products/${result.slug}`);
    });
  }

  const price = parsePrice(draft.price);
  const oldPrice = parsePrice(draft.old);
  const discount = oldPrice > price && price > 0 ? Math.round((1 - price / oldPrice) * 100) : 0;
  const colorItems = Object.entries(COLORS).map(([id, color]) => ({ id, label: color.name, hex: color.hex }));

  return (
    <form className="pn-page pn-product-form" onSubmit={save} noValidate>
      <Link href="/panel/products" className="pn-back">
        <ArrowRight size={16} aria-hidden="true" /> همه‌ی محصول‌ها
      </Link>

      <header className="pn-page-head">
        <h1>{isEdit ? draft.name || "ویرایش محصول" : "محصول جدید"}</h1>
        <p>{isEdit ? "تغییرها بعد از ذخیره فوراً روی سایت دیده می‌شود." : "اطلاعات را کامل کن؛ می‌توانی محصول را پنهان نگه داری و بعداً منتشر کنی."}</p>
      </header>

      <section className="pn-card pn-form-card">
        <h2>اطلاعات پایه</h2>
        <div className="pn-form-grid">
          <Field label="نام محصول" error={errors.name}>
            <input className="pn-input" value={draft.name} onChange={(event) => set({ name: event.target.value })} placeholder="مثلاً تی‌شرت فلکس مردانه" autoComplete="off" />
          </Field>
          <Field label="شناسه‌ی آدرس (لاتین)" error={errors.slug} hint={isEdit ? "بعد از ساخت قابل تغییر نیست." : "در آدرس صفحه‌ی محصول می‌آید."}>
            <input className="pn-input" dir="ltr" value={draft.slug} disabled={isEdit} onChange={(event) => set({ slug: event.target.value.toLowerCase().trim() })} placeholder="flex-tee-men" autoComplete="off" />
          </Field>
          <FilterSelect label="دسته" value={draft.category} options={CATEGORIES} onChange={changeCategory} />
          <FilterSelect label="جنسیت" value={draft.gender} options={GENDER_OPTIONS} onChange={changeGender} />
          <FilterSelect label="برچسب" value={draft.tag} options={TAG_OPTIONS} onChange={(tag) => set({ tag })} />
        </div>
        <Field label="توضیح" error={errors.desc} hint="خالی بگذاری، توضیح پیش‌فرضِ دسته نمایش داده می‌شود.">
          <TextArea className="pn-input pn-textarea" minLength={1} value={draft.desc} onChange={(event) => set({ desc: event.target.value })} />
        </Field>
        <Field label="ویژگی‌ها (هر خط یک مورد)" error={errors.features} hint="خالی بگذاری، ویژگی‌های پیش‌فرضِ دسته نمایش داده می‌شود.">
          <TextArea className="pn-input pn-textarea" minLength={1} value={draft.features} onChange={(event) => set({ features: event.target.value })} />
        </Field>
      </section>

      <section className="pn-card pn-form-card">
        <h2>تصاویر</h2>
        <ProductImages
          title="تصاویر مشترک (همه‌ی رنگ‌ها)"
          hint="برای محصولی که رنگ‌بندی ندارد، یا عکس‌هایی که به رنگ ربطی ندارند (جزئیات پارچه، جدول سایز). بعد از عکس‌های هر رنگ نشان داده می‌شوند."
          images={draft.images}
          onChange={(update) => setDraft((current) => ({ ...current, images: update(current.images) }))}
          error={errors.images}
          productName={draft.name}
        />
        {errors.colorImages && <small className="pn-field-error" role="alert">{errors.colorImages}</small>}
        {draft.colors.map((colorKey) => {
          const list = draft.colorImages[colorKey] ?? [];
          const hasAnyPhoto = draft.images.length > 0 || Object.values(draft.colorImages).some((photos) => photos.length > 0);
          return (
            <ProductImages
              key={colorKey}
              title={`تصاویر رنگ ${COLORS[colorKey].name}`}
              hint={list.length === 0 && hasAnyPhoto ? "این رنگ عکس ندارد؛ مشتری برای آن فقط عکس‌های مشترک یا گرافیک ساده می‌بیند." : "تصویر اول، عکس اصلی همین رنگ روی کارت و صفحه‌ی محصول است."}
              max={MAX_COLOR_IMAGES}
              images={list}
              onChange={(update) => setDraft((current) => ({ ...current, colorImages: { ...current.colorImages, [colorKey]: update(current.colorImages[colorKey] ?? []) } }))}
              productName={`${draft.name}، ${COLORS[colorKey].name}`}
            />
          );
        })}
      </section>

      <section className="pn-card pn-form-card">
        <h2>قیمت</h2>
        <div className="pn-form-grid">
          <Field label="قیمت فروش (تومان)" error={errors.price} hint={price ? `${money(price)} تومان` : undefined}>
            <input className="pn-input" dir="ltr" inputMode="numeric" value={draft.price} onChange={(event) => set({ price: event.target.value })} placeholder="790000" autoComplete="off" />
          </Field>
          <Field label="قیمت قبلی (اختیاری، برای حراج)" error={errors.old} hint={discount ? `${fa(discount)}٪ تخفیف نمایش داده می‌شود` : undefined}>
            <input className="pn-input" dir="ltr" inputMode="numeric" value={draft.old} onChange={(event) => set({ old: event.target.value })} placeholder="1690000" autoComplete="off" />
          </Field>
        </div>
      </section>

      <section className="pn-card pn-form-card">
        <h2>رنگ و کاربرد</h2>
        <ChipGroup legend="رنگ‌ها" items={colorItems} selected={draft.colors} error={errors.colors} onToggle={(id) => set({ colors: toggleItem(draft.colors, id) })} renderLead={(item) => <i className="pn-swatch" style={{ background: item.hex }} aria-hidden="true" />} />
        <ChipGroup legend="مناسب برای" items={ACTIVITIES} selected={draft.activity} error={errors.activity} onToggle={(id) => set({ activity: toggleItem(draft.activity, id) })} />
      </section>

      <section className="pn-card pn-form-card">
        <h2>موجودی</h2>
        <SizeStock category={draft.category} draft={draft} onChange={set} error={errors.sizes || errors.soldOut} />
      </section>

      <section className="pn-card pn-form-card">
        <h2>مشخصات فنی</h2>
        <div className="pn-stat-sliders">
          {STAT_FIELDS.map(({ index, label }) => (
            <label key={label} className="pn-slider">
              <span className="pn-field-label">
                {label} <b>{fa(draft.stats[index])}</b>
              </span>
              <input type="range" min={0} max={100} step={1} value={draft.stats[index]} onChange={(event) => set({ stats: draft.stats.map((value, i) => (i === index ? Number(event.target.value) : value)) })} />
            </label>
          ))}
        </div>
      </section>

      <section className="pn-card pn-form-card pn-publish-row">
        <div>
          <h2>نمایش در سایت</h2>
          <p className="pn-muted-text">{draft.isPublished ? "این محصول در فروشگاه دیده می‌شود." : "پنهان است؛ مشتری آن را نمی‌بیند و نمی‌تواند بخرد."}</p>
        </div>
        <Toggle checked={draft.isPublished} onChange={(isPublished) => set({ isPublished })} label="نمایش محصول در سایت" />
      </section>

      <div className="pn-form-actions">
        <div className="pn-form-buttons">
          {isEdit && draft.isPublished && (
            // لینک معمولی: پنل و سایت استایل جدا دارند و باید بارگذاری کامل شوند.
            <a href={`/product/${draft.slug}`} className="pn-button" data-variant="ghost" target="_blank" rel="noreferrer">
              <ExternalLink size={16} aria-hidden="true" />
              دیدن در سایت
            </a>
          )}
          <button type="submit" className="pn-button" disabled={isSaving}>
            <Save size={18} aria-hidden="true" />
            {isSaving ? "در حال ذخیره…" : isEdit ? "ذخیره‌ی تغییرها" : "ساخت محصول"}
          </button>
        </div>
      </div>
    </form>
  );
}
