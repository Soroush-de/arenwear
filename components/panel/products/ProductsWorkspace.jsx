"use client";

import { useMemo, useState, useTransition } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Database, Eye, EyeOff, FileSpreadsheet, ListChecks, PackageX, Plus, Search, SearchX, Shirt, X } from "lucide-react";
import FilterSelect from "@/components/panel/orders/FilterSelect";
import OrdersPagination from "@/components/panel/orders/OrdersPagination";
import { ProductThumb, StockPill, Toggle } from "./ProductBits";
import { setProductPublishedAction } from "@/app/(panel)/panel/(secured)/products/actions";
import { ALL, normalizeSearchText } from "@/lib/panel/order-filters";
import { paginate } from "@/lib/panel/order-pagination";
import { CATEGORIES, categoryLabel } from "@/lib/products";
import { fa, money } from "@/lib/format";

const STATUS_FILTERS = [
  { id: ALL, label: "همه" },
  { id: "published", label: "منتشرشده" },
  { id: "hidden", label: "پنهان" },
  { id: "low", label: "دارای سایز ناموجود" },
];

const SORTS = [
  { id: "newest", label: "جدیدترین", compare: (a, b) => b.id - a.id },
  { id: "price-high", label: "گران‌ترین", compare: (a, b) => b.price - a.price },
  { id: "price-low", label: "ارزان‌ترین", compare: (a, b) => a.price - b.price },
  { id: "name", label: "نام", compare: (a, b) => a.name.localeCompare(b.name, "fa") },
];

const hasSoldOut = (product) => product.soldOut.length > 0;
const editHref = (product) => `/panel/products/${product.slug}`;

function Stats({ products }) {
  const stats = [
    { id: "all", label: "همه‌ی محصول‌ها", value: products.length, Icon: Shirt },
    { id: "published", label: "منتشرشده در سایت", value: products.filter((product) => product.isPublished).length, Icon: Eye },
    { id: "hidden", label: "پنهان از سایت", value: products.filter((product) => !product.isPublished).length, Icon: EyeOff },
    { id: "low", label: "دارای سایز ناموجود", value: products.filter(hasSoldOut).length, Icon: PackageX, isHighlighted: true },
  ];
  return (
    <section className="pn-stats" aria-label="خلاصه‌ی محصول‌ها">
      {stats.map(({ id, label, value, Icon, isHighlighted }, index) => (
        <article key={id} className="pn-stat" data-highlighted={isHighlighted ? "true" : undefined} style={{ "--index": index }}>
          <span className="pn-stat-icon">
            <Icon size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="pn-stat-label">{label}</p>
            <p className="pn-stat-value">
              <strong>{fa(value)}</strong>
              <small>محصول</small>
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}

function PriceCell({ product }) {
  return (
    <span className="pn-money">
      <strong>{money(product.price)}</strong>
      <small>{product.old ? <s>{money(product.old)}</s> : "تومان"}</small>
    </span>
  );
}

function ProductName({ product }) {
  return (
    <span className="pn-product-name">
      <ProductThumb product={product} />
      <span className="pn-customer-text">
        <strong>{product.name}</strong>
        <small dir="ltr">{product.slug}</small>
      </span>
    </span>
  );
}

export default function ProductsWorkspace({ products, storageKind }) {
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [sortId, setSortId] = useState(SORTS[0].id);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);
    const compare = SORTS.find((sort) => sort.id === sortId).compare;
    return products
      .filter((product) => category === ALL || product.category === category)
      .filter((product) => status === ALL || (status === "published" ? product.isPublished : status === "hidden" ? !product.isPublished : hasSoldOut(product)))
      .filter((product) => !query || normalizeSearchText(`${product.name} ${product.slug}`).includes(query))
      .sort(compare);
  }, [products, search, category, status, sortId]);

  const pagination = paginate(filtered, page, pageSize);
  const withReset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  function togglePublished(product, isPublished) {
    startSaving(async () => {
      const result = await setProductPublishedAction(product.slug, isPublished);
      if (result.ok) toast.success(isPublished ? "محصول در سایت نمایش داده می‌شود." : "محصول از سایت پنهان شد.", { id: "product-publish" });
      else toast.error(result.message, { id: "product-publish" });
    });
  }

  return (
    <div className="pn-page">
      <header className="pn-page-head pn-head-row">
        <div>
          <h1>محصول‌ها</h1>
          <p>محصول‌های فروشگاه را اضافه، ویرایش یا از سایت پنهان کن و موجودی هر سایز را مشخص کن.</p>
        </div>
        <div className="pn-head-actions">
          <Link href="/panel/products/bulk" className="pn-button" data-variant="ghost">
            <ListChecks size={18} aria-hidden="true" />
            ویرایش گروهی
          </Link>
          <Link href="/panel/products/import" className="pn-button" data-variant="ghost">
            <FileSpreadsheet size={18} aria-hidden="true" />
            ایجاد گروهی با اکسل
          </Link>
          <Link href="/panel/products/new" className="pn-button">
            <Plus size={18} aria-hidden="true" />
            محصول جدید
          </Link>
        </div>
      </header>

      {storageKind === "memory" && (
        <p className="pn-banner" role="status">
          <Database size={16} aria-hidden="true" />
          Redis وصل نیست؛ تغییر محصول‌ها فعلاً در حافظه‌ی موقت می‌ماند و با ری‌استارت به حالت اولیه برمی‌گردد.
        </p>
      )}

      <Stats products={products} />

      <section className="pn-card pn-filters" aria-label="فیلتر محصول‌ها">
        <div className="pn-filters-grid">
          <label className="pn-search">
            <span className="pn-field-label">جستجو</span>
            <span className="pn-search-box">
              <Search size={18} aria-hidden="true" />
              <input type="search" value={search} onChange={(event) => withReset(setSearch)(event.target.value)} placeholder="نام یا شناسه‌ی آدرس…" />
              {search && (
                <button type="button" className="pn-search-clear" aria-label="پاک‌کردن جستجو" onClick={() => withReset(setSearch)("")}>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </span>
          </label>
          <FilterSelect label="دسته" value={category} onChange={withReset(setCategory)} options={[{ id: ALL, label: "همه" }, ...CATEGORIES]} />
          <FilterSelect label="وضعیت" value={status} onChange={withReset(setStatus)} options={STATUS_FILTERS} />
          <FilterSelect label="مرتب‌سازی" value={sortId} onChange={withReset(setSortId)} options={SORTS} />
        </div>
      </section>

      <section className="pn-card pn-results" data-pending={isSaving ? "true" : undefined}>
        {pagination.total === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-icon">
              <SearchX size={28} aria-hidden="true" />
            </span>
            <h2>محصولی با این فیلترها پیدا نشد</h2>
            <p>جستجو یا فیلترها را تغییر بده.</p>
          </div>
        ) : (
          <>
            <div className="pn-results-desktop">
              <div className="pn-table-scroll">
                <table className="pn-table">
                  <thead>
                    <tr>
                      {["محصول", "دسته", "قیمت (تومان)", "موجودی", "در سایت"].map((column) => (
                        <th key={column} scope="col">
                          {column}
                        </th>
                      ))}
                      <th scope="col">
                        <span className="pn-visually-hidden">ویرایش</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagination.items.map((product, index) => (
                      <tr key={product.slug} className="pn-row" style={{ "--index": index }} onClick={() => router.push(editHref(product))}>
                        <td>
                          <Link href={editHref(product)} className="pn-customer" onClick={(event) => event.stopPropagation()}>
                            <ProductName product={product} />
                          </Link>
                        </td>
                        <td>{categoryLabel(product.category)}</td>
                        <td>
                          <PriceCell product={product} />
                        </td>
                        <td>
                          <StockPill product={product} />
                        </td>
                        <td>
                          <Toggle checked={product.isPublished} disabled={isSaving} label={`نمایش «${product.name}» در سایت`} onChange={(value) => togglePublished(product, value)} />
                        </td>
                        <td className="pn-row-arrow">
                          <ChevronLeft size={18} aria-hidden="true" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pn-results-mobile">
              <ul className="pn-order-cards">
                {pagination.items.map((product, index) => (
                  <li key={product.slug} style={{ "--index": index }}>
                    <div className="pn-order-card pn-product-card" onClick={() => router.push(editHref(product))}>
                      <Link href={editHref(product)} className="pn-product-card-main" onClick={(event) => event.stopPropagation()}>
                        <ProductName product={product} />
                        <ChevronLeft size={18} aria-hidden="true" />
                      </Link>
                      <span className="pn-order-card-bottom">
                        <StockPill product={product} />
                        <PriceCell product={product} />
                      </span>
                      <span className="pn-order-card-bottom">
                        <span className="pn-muted-text">{product.isPublished ? "نمایش در سایت" : "پنهان از سایت"}</span>
                        <Toggle checked={product.isPublished} disabled={isSaving} label={`نمایش «${product.name}» در سایت`} onChange={(value) => togglePublished(product, value)} />
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <OrdersPagination pagination={pagination} itemLabel="محصول" onPageChange={setPage} onPageSizeChange={withReset(setPageSize)} />
          </>
        )}
      </section>
    </div>
  );
}
