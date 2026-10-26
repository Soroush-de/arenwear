"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Database, Repeat, Search, SearchX, Users, Wallet, Crown, X } from "lucide-react";
import MedalBadge from "@/components/panel/analytics/MedalBadge";
import { compact } from "@/components/panel/analytics/chart-kit";
import CustomerAvatar from "@/components/panel/orders/CustomerAvatar";
import FilterSelect from "@/components/panel/orders/FilterSelect";
import OrdersPagination from "@/components/panel/orders/OrdersPagination";
import { ALL, normalizeSearchText } from "@/lib/panel/order-filters";
import { paginate } from "@/lib/panel/order-pagination";
import { fa, money } from "@/lib/format";

const NO_MEDAL = "none";
const SORTS = [
  { id: "spent", label: "بیشترین خرید", compare: (a, b) => b.totalSpent - a.totalSpent },
  { id: "orders", label: "بیشترین تعداد سفارش", compare: (a, b) => b.orderCount - a.orderCount },
  { id: "average", label: "بیشترین میانگین سفارش", compare: (a, b) => b.averageOrderValue - a.averageOrderValue },
  { id: "recent", label: "جدیدترین خرید", compare: (a, b) => (a.daysSinceLast ?? Infinity) - (b.daysSinceLast ?? Infinity) },
];

const profileHref = (customer) => `/panel/customers/${customer.mobile}`;

function SegmentPill({ segment }) {
  return (
    <span className="pn-pill" data-tone={segment.tone} title={segment.hint}>
      {segment.label}
    </span>
  );
}

function SummaryStats({ summary }) {
  const stats = [
    { id: "count", label: "همه‌ی مشتری‌ها", value: fa(summary.customerCount), unit: "نفر", Icon: Users },
    { id: "repeat", label: "نرخ خرید دوباره", value: `${fa(Math.round(summary.repeatRate))}٪`, Icon: Repeat, hint: "خریدارانی که حداقل دو بار خرید کرده‌اند" },
    { id: "ltv", label: "میانگین ارزش هر مشتری", value: compact(summary.averageLifetimeValue), unit: "تومان", Icon: Wallet },
    { id: "pareto", label: "سهم ۲۰٪ برتر از فروش", value: `${fa(Math.round(summary.topFifthShare))}٪`, Icon: Crown, isHighlighted: true, hint: "هرچه بیشتر، فروش وابسته‌تر به چند مشتری است" },
  ];
  return (
    <section className="pn-stats" aria-label="خلاصه‌ی مشتری‌ها">
      {stats.map(({ id, label, value, unit, hint, Icon, isHighlighted }, index) => (
        <article key={id} className="pn-stat" data-highlighted={isHighlighted ? "true" : undefined} style={{ "--index": index }}>
          <span className="pn-stat-icon">
            <Icon size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="pn-stat-label">{label}</p>
            <p className="pn-stat-value">
              <strong>{value}</strong>
              {unit && <small>{unit}</small>}
            </p>
            {hint && <p className="pn-stat-hint">{hint}</p>}
          </div>
        </article>
      ))}
    </section>
  );
}

/** نردبان مدال‌ها؛ با کلیک روی هر مدال لیست فقط همان مدال را نشان می‌دهد. */
function MedalLadder({ medalCounts, noMedalCount, selected, onSelect }) {
  const tiers = [
    ...medalCounts.map((medal) => ({ id: medal.id, medal, count: medal.count, hint: `از ${compact(medal.minSpent)} تومان خرید` })),
    { id: NO_MEDAL, medal: null, count: noMedalCount, hint: "هنوز به مدال نرسیده" },
  ];
  return (
    <section className="pn-medal-ladder" aria-label="مدال‌های مشتری">
      {tiers.map((tier) => (
        <button key={tier.id} type="button" className="pn-medal-tier" aria-pressed={selected === tier.id} onClick={() => onSelect(selected === tier.id ? ALL : tier.id)}>
          <MedalBadge medal={tier.medal} size={44} />
          <span>
            <strong>{tier.medal ? tier.medal.label : "بدون مدال"}</strong>
            <small>{tier.hint}</small>
          </span>
          <b>{fa(tier.count)}</b>
        </button>
      ))}
    </section>
  );
}

function CustomersTable({ customers }) {
  const router = useRouter();
  // کل ردیف قابل‌کلیک است (نه فقط اسم). کلیک روی لینک/دکمه یا وسط انتخاب متن دخالت داده نمی‌شود.
  const openProfile = (event, customer) => {
    if (event.target.closest("a, button") || window.getSelection()?.toString()) return;
    router.push(profileHref(customer));
  };
  return (
    <div className="pn-table-scroll">
      <table className="pn-table">
        <thead>
          <tr>
            {["رتبه", "مشتری", "مدال", "وضعیت", "سفارش", "جمع خرید", "آخرین خرید"].map((column) => (
              <th key={column} scope="col">{column}</th>
            ))}
            <th scope="col"><span className="pn-visually-hidden">مشاهده‌ی پروفایل</span></th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer, index) => (
            <tr key={customer.id} className="pn-row" style={{ "--index": index }} onClick={(event) => openProfile(event, customer)}>
              <td>{customer.orderCount ? fa(customer.rank) : "—"}</td>
              <td>
                <Link href={profileHref(customer)} className="pn-customer">
                  <CustomerAvatar name={customer.name} />
                  <span className="pn-customer-text">
                    <strong>{customer.name}</strong>
                    <small dir="ltr">{fa(customer.mobile)}</small>
                  </span>
                </Link>
              </td>
              <td><MedalBadge medal={customer.medal} size={34} showLabel /></td>
              <td><SegmentPill segment={customer.segment} /></td>
              <td>{fa(customer.orderCount)}</td>
              <td>
                <span className="pn-money">
                  <strong>{money(customer.totalSpent)}</strong>
                  <small>تومان</small>
                </span>
              </td>
              <td>{customer.lastOrderLabel ?? "—"}</td>
              <td className="pn-row-arrow"><ChevronLeft size={18} aria-hidden="true" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CustomerCards({ customers }) {
  return (
    <ul className="pn-order-cards">
      {customers.map((customer, index) => (
        <li key={customer.id} style={{ "--index": index }}>
          <Link href={profileHref(customer)} className="pn-order-card">
            <span className="pn-order-card-top">
              <span className="pn-customer">
                <CustomerAvatar name={customer.name} />
                <span className="pn-customer-text">
                  <strong>{customer.name}</strong>
                  <small dir="ltr">{fa(customer.mobile)}</small>
                </span>
              </span>
              <MedalBadge medal={customer.medal} size={36} />
            </span>
            <span className="pn-order-card-bottom">
              <SegmentPill segment={customer.segment} />
              <span className="pn-money">
                <strong>{money(customer.totalSpent)}</strong>
                <small>{fa(customer.orderCount)} سفارش</small>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function CustomersWorkspace({ customers, summary, storageKind }) {
  const [search, setSearch] = useState("");
  const [medal, setMedal] = useState(ALL);
  const [segment, setSegment] = useState(ALL);
  const [sortId, setSortId] = useState(SORTS[0].id);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const query = normalizeSearchText(search);
    const compare = SORTS.find((sort) => sort.id === sortId).compare;
    return customers
      .filter((customer) => medal === ALL || (medal === NO_MEDAL ? !customer.medal : customer.medal?.id === medal))
      .filter((customer) => segment === ALL || customer.segment.id === segment)
      .filter((customer) => !query || normalizeSearchText(`${customer.name} ${customer.mobile} ${customer.city}`).includes(query))
      .sort(compare);
  }, [customers, search, medal, segment, sortId]);

  const pagination = paginate(filtered, page, pageSize);
  const noMedalCount = customers.filter((customer) => !customer.medal).length;
  const reset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <h1>مشتری‌ها</h1>
        <p>مشتری‌ها بر اساس جمع خرید مدال می‌گیرند. روی هر مشتری بزن تا داشبورد اختصاصی‌اش را ببینی.</p>
      </header>

      {storageKind === "memory" && (
        <p className="pn-banner" role="status">
          <Database size={16} aria-hidden="true" />
          Redis وصل نیست؛ مشتری‌ها از داده‌ی موقت (یا نمایشی) ساخته شده‌اند.
        </p>
      )}

      <SummaryStats summary={summary} />
      <MedalLadder medalCounts={summary.medalCounts} noMedalCount={noMedalCount} selected={medal} onSelect={reset(setMedal)} />

      <section className="pn-card pn-filters" aria-label="فیلتر مشتری‌ها">
        <div className="pn-filters-grid">
          <label className="pn-search">
            <span className="pn-field-label">جستجو</span>
            <span className="pn-search-box">
              <Search size={18} aria-hidden="true" />
              <input type="search" value={search} onChange={(event) => reset(setSearch)(event.target.value)} placeholder="نام، موبایل یا شهر…" />
              {search && (
                <button type="button" className="pn-search-clear" aria-label="پاک‌کردن جستجو" onClick={() => reset(setSearch)("")}>
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </span>
          </label>
          <FilterSelect label="وضعیت مشتری" value={segment} onChange={reset(setSegment)} options={[{ id: ALL, label: "همه" }, ...summary.segmentCounts.map(({ id, label, count }) => ({ id, label: `${label} (${fa(count)})` }))]} />
          <FilterSelect label="مرتب‌سازی" value={sortId} onChange={reset(setSortId)} options={SORTS} />
        </div>
      </section>

      <section className="pn-card pn-results">
        {pagination.total === 0 ? (
          <div className="pn-empty">
            <span className="pn-empty-icon"><SearchX size={28} aria-hidden="true" /></span>
            <h2>مشتری‌ای با این فیلترها پیدا نشد</h2>
            <p>جستجو یا فیلتر مدال و وضعیت را تغییر بده.</p>
          </div>
        ) : (
          <>
            <div className="pn-results-desktop"><CustomersTable customers={pagination.items} /></div>
            <div className="pn-results-mobile"><CustomerCards customers={pagination.items} /></div>
            <OrdersPagination pagination={pagination} itemLabel="مشتری" onPageChange={setPage} onPageSizeChange={(size) => reset(setPageSize)(size)} />
          </>
        )}
      </section>
    </div>
  );
}
