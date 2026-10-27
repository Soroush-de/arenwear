"use client";

import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowRight, Search, SearchX, X } from "lucide-react";
import FilterSelect from "@/components/panel/orders/FilterSelect";
import { ProductThumb } from "./ProductBits";
import { bulkUpdateProductsAction } from "@/app/(panel)/panel/(secured)/products/actions";
import { BULK_LIMITS, previewBulk } from "@/lib/panel/bulk-products";
import { ALL, normalizeSearchText } from "@/lib/panel/order-filters";
import { CATEGORIES, categoryLabel } from "@/lib/products";
import { fa, money, toEn } from "@/lib/format";

const STATUS_FILTERS = [
  { id: ALL, label: "همه" },
  { id: "published", label: "منتشرشده" },
  { id: "hidden", label: "پنهان" },
  { id: "sale", label: "تخفیف‌دار" },
];

const ACTIONS = [
  { id: "publish", label: "نمایش در سایت", hint: "همه‌ی انتخاب‌شده‌ها فعال می‌شوند. آن‌هایی که از قبل فعال‌اند دست نمی‌خورند." },
  { id: "hide", label: "پنهان از سایت", hint: "همه‌ی انتخاب‌شده‌ها غیرفعال می‌شوند. آن‌هایی که از قبل پنهان‌اند دست نمی‌خورند." },
  { id: "discount", label: "تخفیف درصدی", hint: "از قیمت اصلی محصول حساب می‌شود، پس دوباره زدنش تخفیف روی تخفیف نمی‌شود. قیمت به هزار تومان گرد می‌شود." },
  { id: "clear-discount", label: "حذف تخفیف", hint: "قیمت به «قیمت قبلی» برمی‌گردد و خط‌خوردگی برداشته می‌شود." },
  { id: "adjust", label: "افزایش یا کاهش قیمت (مبلغ ثابت)", hint: "فرقی نمی‌کند قیمت هر محصول چند است؛ همین مبلغ به همه‌شان اضافه یا از همه‌شان کم می‌شود. اگر تخفیف دارند، قیمت قبلی هم جابه‌جا می‌شود." },
];

const isOnSale = (product) => product.old != null;
const toNumber = (value) => Number(toEn(String(value ?? "")).replace(/[,٬،\s]/g, ""));

function PriceChange({ before, after }) {
  return (
    <span className="pn-bulk-change">
      <s>{money(before)}</s>
      <span aria-hidden="true">←</span>
      <strong>{money(after)}</strong>
    </span>
  );
}

/** پنجره‌ی انتخاب و تایید عملیات؛ <dialog> بومی: فوکوس‌تله، Esc و overscroll درست. */
export function BulkDialog({ products, onClose, onDone }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [isSaving, startSaving] = useTransition();
  const [kind, setKind] = useState("discount");
  const [percent, setPercent] = useState("10");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("increase");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const operation = useMemo(() => {
    if (kind === "discount") return { kind, percent: toNumber(percent) };
    if (kind === "adjust") return { kind, amount: (direction === "increase" ? 1 : -1) * toNumber(amount) };
    return { kind };
  }, [kind, percent, amount, direction]);

  const isInputValid =
    kind === "discount"
      ? Number.isInteger(operation.percent) && operation.percent >= BULK_LIMITS.minPercent && operation.percent <= BULK_LIMITS.maxPercent
      : kind === "adjust"
        ? Number.isInteger(operation.amount) && operation.amount !== 0
        : true;

  const preview = useMemo(() => (isInputValid ? previewBulk(products, operation) : null), [products, operation, isInputValid]);
  const action = ACTIONS.find((entry) => entry.id === kind);

  function submit(event) {
    event.preventDefault();
    if (!preview || preview.changed.length === 0) return;
    startSaving(async () => {
      const result = await bulkUpdateProductsAction(products.map((product) => product.slug), operation);
      if (!result.ok) {
        toast.error(result.message, { id: "bulk-products" });
        return;
      }
      const parts = [`${fa(result.changed)} محصول تغییر کرد`];
      if (result.same > 0) parts.push(`${fa(result.same)} از قبل همین حالت را داشت`);
      if (result.skipped.length > 0) parts.push(`${fa(result.skipped.length)} رد شد`);
      toast.success(`${parts.join("، ")}.`, { id: "bulk-products", duration: 6000 });
      onDone();
    });
  }

  return (
    <dialog ref={dialogRef} className="pn-bulk-dialog" aria-labelledby={titleId} onClose={onClose} onCancel={() => !isSaving && onClose()}>
      <form onSubmit={submit} className="pn-bulk-form">
        <header className="pn-bulk-dialog-head">
          <h2 id={titleId}>ویرایش {fa(products.length)} محصول</h2>
          <button type="button" className="pn-bulk-close" aria-label="بستن" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <fieldset className="pn-bulk-options">
          <legend className="pn-field-label">چه کاری انجام شود؟</legend>
          {ACTIONS.map((entry) => (
            <label key={entry.id} className="pn-bulk-option" data-active={kind === entry.id ? "true" : undefined}>
              <input type="radio" name="bulk-kind" value={entry.id} checked={kind === entry.id} onChange={() => setKind(entry.id)} />
              <span>{entry.label}</span>
            </label>
          ))}
        </fieldset>

        {kind === "discount" && (
          <label className="pn-field">
            <span className="pn-field-label">درصد تخفیف ({fa(BULK_LIMITS.minPercent)} تا {fa(BULK_LIMITS.maxPercent)})</span>
            <input className="pn-input" dir="ltr" name="percent" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} value={percent} onChange={(event) => setPercent(event.target.value)} placeholder="مثلاً ۲۰…" />
          </label>
        )}
        {kind === "adjust" && (
          <div className="pn-bulk-adjust">
            <fieldset className="pn-bulk-segment">
              <legend className="pn-field-label">نوع تغییر</legend>
              {[
                ["increase", "افزایش"],
                ["decrease", "کاهش"],
              ].map(([id, label]) => (
                <label key={id} data-active={direction === id ? "true" : undefined}>
                  <input type="radio" name="bulk-direction" value={id} checked={direction === id} onChange={() => setDirection(id)} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <label className="pn-field">
              <span className="pn-field-label">مبلغ (تومان)</span>
              <input className="pn-input" dir="ltr" name="amount" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="مثلاً ۱۰۰۰۰۰…" />
            </label>
          </div>
        )}

        <p className="pn-bulk-hint">{action.hint}</p>

        <section className="pn-bulk-preview" aria-live="polite" aria-label="پیش‌نمایش">
          {!preview ? (
            <p className="pn-muted-text">مقدار را وارد کن تا پیش‌نمایش بیاید.</p>
          ) : (
            <>
              <p>
                <strong>{fa(preview.changed.length)}</strong> محصول تغییر می‌کند
                {preview.same > 0 && <> · {fa(preview.same)} از قبل همین حالت را دارد</>}
                {preview.skipped.length > 0 && <> · {fa(preview.skipped.length)} رد می‌شود</>}
              </p>
              {preview.changed.length > 0 && (
                <ul className="pn-bulk-samples">
                  {preview.changed.slice(0, 4).map(({ product, result }) => (
                    <li key={product.slug}>
                      <span className="pn-bulk-sample-name">{product.name}</span>
                      {result.next.price !== product.price ? (
                        <PriceChange before={product.price} after={result.next.price} />
                      ) : (
                        <strong>{result.next.isPublished ? "منتشر می‌شود" : "پنهان می‌شود"}</strong>
                      )}
                    </li>
                  ))}
                  {preview.changed.length > 4 && <li className="pn-muted-text">و {fa(preview.changed.length - 4)} محصول دیگر…</li>}
                </ul>
              )}
              {preview.skipped.length > 0 && (
                <details className="pn-bulk-skipped">
                  <summary>چرا {fa(preview.skipped.length)} محصول رد می‌شود؟</summary>
                  <ul>
                    {preview.skipped.slice(0, 20).map(({ product, result }) => (
                      <li key={product.slug}>
                        {product.name}: {result.reason}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </>
          )}
        </section>

        <footer className="pn-bulk-dialog-foot">
          <button type="button" className="pn-button" data-variant="ghost" onClick={onClose} disabled={isSaving}>
            انصراف
          </button>
          <button type="submit" className="pn-button" disabled={isSaving || !preview || preview.changed.length === 0}>
            {isSaving ? "در حال اعمال…" : preview?.changed.length ? `اعمال روی ${fa(preview.changed.length)} محصول` : "تغییری برای اعمال نیست"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

export default function BulkProductsWorkspace({ products }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [selected, setSelected] = useState(() => new Set());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const selectAllRef = useRef(null);

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);
    return products
      .filter((product) => category === ALL || product.category === category)
      .filter((product) => status === ALL || (status === "published" ? product.isPublished : status === "hidden" ? !product.isPublished : isOnSale(product)))
      .filter((product) => !query || normalizeSearchText(`${product.name} ${product.slug}`).includes(query));
  }, [products, search, category, status]);

  const selectedProducts = useMemo(() => products.filter((product) => selected.has(product.slug)), [products, selected]);
  const selectedInView = filtered.filter((product) => selected.has(product.slug)).length;
  const allInViewSelected = filtered.length > 0 && selectedInView === filtered.length;

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = selectedInView > 0 && !allInViewSelected;
  }, [selectedInView, allInViewSelected]);

  const toggle = (slug) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  const toggleAllInView = () =>
    setSelected((current) => {
      const next = new Set(current);
      filtered.forEach((product) => (allInViewSelected ? next.delete(product.slug) : next.add(product.slug)));
      return next;
    });

  return (
    <div className="pn-page pn-bulk-page">
      <Link href="/panel/products" className="pn-back">
        <ArrowRight size={16} aria-hidden="true" /> همه‌ی محصول‌ها
      </Link>
      <header className="pn-page-head">
        <h1>ویرایش گروهی محصول‌ها</h1>
        <p>محصول‌ها را با جستجو و فیلتر پیدا کن، چندتا را انتخاب کن و یک‌جا فعال، غیرفعال، تخفیف‌دار یا گران‌تر و ارزان‌ترشان کن.</p>
      </header>

      <section className="pn-card pn-filters" aria-label="فیلتر محصول‌ها">
        <div className="pn-filters-grid">
          <label className="pn-search">
            <span className="pn-field-label">جستجو</span>
            <span className="pn-search-box">
              <Search size={18} aria-hidden="true" />
              <input type="search" name="search" autoComplete="off" spellCheck={false} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="نام یا شناسه‌ی آدرس…" />
              {search && (
                <button type="button" className="pn-search-clear" aria-label="پاک‌کردن جستجو" onClick={() => setSearch("")}>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </span>
          </label>
          <FilterSelect label="دسته" value={category} onChange={setCategory} options={[{ id: ALL, label: "همه" }, ...CATEGORIES]} />
          <FilterSelect label="وضعیت" value={status} onChange={setStatus} options={STATUS_FILTERS} />
        </div>
      </section>

      <section className="pn-card pn-bulk-list" aria-label="محصول‌ها">
        {filtered.length === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-icon">
              <SearchX size={28} aria-hidden="true" />
            </span>
            <h2>محصولی با این فیلترها پیدا نشد</h2>
            <p>جستجو یا فیلترها را تغییر بده.</p>
          </div>
        ) : (
          <>
            <label className="pn-bulk-row pn-bulk-all">
              <input ref={selectAllRef} type="checkbox" checked={allInViewSelected} onChange={toggleAllInView} />
              <span>
                انتخاب همه‌ی {fa(filtered.length)} محصولِ نمایش‌داده‌شده
              </span>
            </label>
            <ul>
              {filtered.map((product) => (
                <li key={product.slug}>
                  <label className="pn-bulk-row" data-selected={selected.has(product.slug) ? "true" : undefined}>
                    <input type="checkbox" checked={selected.has(product.slug)} onChange={() => toggle(product.slug)} />
                    <ProductThumb product={product} />
                    <span className="pn-bulk-info">
                      <strong>{product.name}</strong>
                      <small>
                        {categoryLabel(product.category)} · {product.isPublished ? "منتشرشده" : "پنهان"}
                      </small>
                    </span>
                    <span className="pn-money">
                      <strong>{money(product.price)}</strong>
                      <small>{product.old ? <s>{money(product.old)}</s> : "تومان"}</small>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <div className="pn-bulk-bar" role="region" aria-label="انتخاب‌شده‌ها" data-visible={selected.size > 0 ? "true" : undefined}>
        <p aria-live="polite">
          <strong>{fa(selected.size)}</strong> محصول انتخاب شده
        </p>
        <button type="button" className="pn-button" data-variant="ghost" onClick={() => setSelected(new Set())}>
          لغو انتخاب
        </button>
        <button type="button" className="pn-button" onClick={() => setIsDialogOpen(true)} disabled={selected.size === 0}>
          ویرایش
        </button>
      </div>

      {isDialogOpen && (
        <BulkDialog
          products={selectedProducts}
          onClose={() => setIsDialogOpen(false)}
          onDone={() => {
            setIsDialogOpen(false);
            setSelected(new Set());
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
