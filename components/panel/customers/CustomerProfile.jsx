"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, Compass, Crown, Repeat, ShoppingBag, ShoppingBasket, TicketPercent, Trophy, Wallet, Zap, Timer } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import MedalBadge from "@/components/panel/analytics/MedalBadge";
import KpiCard from "@/components/panel/analytics/KpiCard";
import { AXIS_TICK, ChartCard, ChartTooltip, GRID_STROKE, SERIES, compact, truncate } from "@/components/panel/analytics/chart-kit";
import CustomerAvatar from "@/components/panel/orders/CustomerAvatar";
import StatusPill from "@/components/panel/orders/StatusPill";
import { ACHIEVEMENTS } from "@/lib/panel/analytics/customers";
import { fa, money } from "@/lib/format";

const ACHIEVEMENT_ICONS = { repeat: Repeat, "shopping-basket": ShoppingBasket, "ticket-percent": TicketPercent, zap: Zap, compass: Compass };

function TimelineTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="pn-tooltip" role="status">
      <strong>خرید {fa(point.label)} — {point.dateLabel}</strong>
      <p><span>مبلغ این خرید</span><b>{money(point.total)} تومان</b></p>
      <p><span>جمع تا اینجا</span><b>{money(point.cumulative)} تومان</b></p>
    </div>
  );
}

function MedalProgress({ customer }) {
  const progress = customer.medalProgress;
  return (
    <div className="pn-medal-progress">
      {progress ? (
        <>
          <p>
            <strong>{money(progress.remaining)} تومان</strong> تا مدال <strong>{progress.nextMedal.label}</strong>
          </p>
          <div className="pn-progress" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100} aria-label="پیشرفت تا مدال بعدی">
            <i style={{ width: `${progress.percent}%` }} />
          </div>
          <small>{fa(progress.percent)}٪ مسیر طی شده</small>
        </>
      ) : (
        <p><Trophy size={16} aria-hidden="true" /> به بالاترین مدال رسیده است.</p>
      )}
    </div>
  );
}

function Achievements({ unlocked }) {
  const unlockedIds = new Set(unlocked.map((item) => item.id));
  return (
    <ChartCard title="دستاوردها" subtitle={`${fa(unlocked.length)} از ${fa(ACHIEVEMENTS.length)} دستاورد باز شده`}>
      <ul className="pn-achievements">
        {ACHIEVEMENTS.map((achievement) => {
          const Icon = ACHIEVEMENT_ICONS[achievement.icon] ?? Trophy;
          const isUnlocked = unlockedIds.has(achievement.id);
          return (
            <li key={achievement.id} data-unlocked={isUnlocked ? "true" : "false"}>
              <span><Icon size={18} aria-hidden="true" /></span>
              <div>
                <strong>{achievement.label}</strong>
                <small>{achievement.hint}</small>
              </div>
              <em>{isUnlocked ? "باز شد" : "قفل"}</em>
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}

function ShareList({ items, valueKey = "spent" }) {
  const max = Math.max(1, ...items.map((item) => item[valueKey]));
  return (
    <ol className="pn-ranking">
      {items.map((item, index) => (
        <li key={item.key}>
          <span className="pn-ranking-index">
            {item.hex ? <i className="pn-swatch" style={{ background: item.hex }} aria-hidden="true" /> : fa(index + 1)}
          </span>
          <div>
            <p>
              <strong>{item.name}</strong>
              <small>{fa(item.quantity)} عدد</small>
            </p>
            <span className="pn-ranking-bar" aria-hidden="true"><i style={{ width: `${(item[valueKey] / max) * 100}%` }} /></span>
          </div>
          <b>{compact(item[valueKey])}</b>
        </li>
      ))}
    </ol>
  );
}

export default function CustomerProfile({ profile }) {
  const { customer } = profile;
  const hasPurchases = customer.orderCount > 0;

  const kpis = [
    { id: "spent", label: "جمع خرید", value: compact(customer.totalSpent), unit: "تومان", Icon: Wallet, isHero: true, hint: hasPurchases ? `${fa(profile.revenueShare.toFixed(1).replace(".", "٫"))}٪ از کل فروش` : undefined },
    { id: "orders", label: "تعداد سفارش", value: fa(customer.orderCount), unit: "عدد", Icon: ShoppingBag, hint: customer.cancelledCount ? `${fa(customer.cancelledCount)} لغو` : undefined },
    { id: "aov", label: "میانگین هر سفارش", value: compact(customer.averageOrderValue), unit: "تومان", Icon: Crown, hint: hasPurchases ? `بزرگ‌ترین: ${compact(customer.maxOrderTotal)}` : undefined },
    { id: "gap", label: "فاصله‌ی بین خریدها", value: profile.averageGapDays === null ? "—" : fa(profile.averageGapDays), unit: profile.averageGapDays === null ? undefined : "روز", Icon: Timer },
    { id: "last", label: "آخرین خرید", value: customer.daysSinceLast === null ? "—" : customer.daysSinceLast === 0 ? "امروز" : fa(customer.daysSinceLast), unit: customer.daysSinceLast ? "روز پیش" : undefined, Icon: CalendarClock, hint: customer.lastOrderLabel ?? undefined },
  ];

  return (
    <div className="pn-page">
      <Link href="/panel/customers" className="pn-back">
        <ArrowRight size={16} aria-hidden="true" /> همه‌ی مشتری‌ها
      </Link>

      <section className="pn-card pn-profile-hero">
        <CustomerAvatar name={customer.name} />
        <div className="pn-profile-id">
          <h1>{customer.name}</h1>
          <p><bdi dir="ltr">{fa(customer.mobile)}</bdi></p>
          <p>{customer.province}، {customer.city}</p>
          <div className="pn-profile-tags">
            <span className="pn-pill" data-tone={customer.segment.tone} title={customer.segment.hint}>{customer.segment.label}</span>
            {profile.rankLabel && <span className="pn-pill" data-tone="info">رتبه‌ی {fa(profile.rankLabel.rank)} از {fa(profile.rankLabel.of)} خریدار</span>}
          </div>
        </div>
        <div className="pn-profile-medal">
          <MedalBadge medal={customer.medal} size={84} showLabel />
          <MedalProgress customer={customer} />
        </div>
      </section>

      <section className="pn-stats pn-kpis" aria-label="شاخص‌های مشتری">
        {kpis.map((kpi, index) => <KpiCard key={kpi.id} {...kpi} index={index} />)}
      </section>

      {hasPurchases && (
        <div className="pn-chart-grid">
          <ChartCard title="مسیر خرید مشتری" subtitle="جمع تجمعی خرید بعد از هر سفارش (تومان)" className="pn-chart-wide">
            <div className="pn-chart" dir="ltr" style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={profile.spendTimeline} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                  <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={fa} />
                  <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={64} tickFormatter={compact} />
                  <Tooltip content={<TimelineTooltip />} cursor={{ stroke: "var(--pn-border-strong)" }} />
                  <Area type="monotone" dataKey="cumulative" name="جمع خرید" stroke={SERIES[0]} strokeWidth={2} fill={SERIES[0]} fillOpacity={0.18} dot={{ r: 4, fill: SERIES[0], stroke: "var(--pn-surface)", strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <Achievements unlocked={customer.achievements} />

          <ChartCard title={profile.categories[0] ? `بیشتر «${profile.categories[0].name}» می‌خرد` : "دسته‌های موردعلاقه"} subtitle="جمع خرید هر دسته (تومان)">
            <div className="pn-chart" dir="ltr" style={{ height: Math.max(160, profile.categories.length * 44 + 16) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={profile.categories.map((item) => ({ ...item, revenue: item.spent }))} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }} barCategoryGap={10}>
                  <CartesianGrid stroke={GRID_STROKE} horizontal={false} />
                  <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={compact} />
                  <YAxis type="category" dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} width={84} tickFormatter={(name) => truncate(name, 12)} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--pn-hover)" }} />
                  <Bar dataKey="revenue" name="خرید" fill={SERIES[1]} radius={[0, 4, 4, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="رنگ‌های موردعلاقه" subtitle="بر اساس مبلغ خرید">
            <ShareList items={profile.colors} />
          </ChartCard>

          <ChartCard title="سایزهای پرتکرار" subtitle="برای پیشنهاد سایز مناسب به این مشتری">
            <ul className="pn-chips">
              {profile.sizes.map((size) => (
                <li key={size.key}><strong>{size.name}</strong><small>{fa(size.quantity)} عدد</small></li>
              ))}
            </ul>
          </ChartCard>
        </div>
      )}

      <section className="pn-card pn-results">
        <header className="pn-chart-head pn-pad">
          <div>
            <h2>آخرین سفارش‌ها</h2>
            <p>روی سفارش بزن تا در صفحه‌ی سفارش‌ها باز شود.</p>
          </div>
        </header>
        <div className="pn-table-scroll">
          <table className="pn-table">
            <thead>
              <tr>{["کد سفارش", "تاریخ", "اقلام", "مبلغ", "وضعیت"].map((column) => <th key={column} scope="col">{column}</th>)}</tr>
            </thead>
            <tbody>
              {profile.recentOrders.map((order) => (
                <tr key={order.id} className="pn-row">
                  <td><Link href={`/panel?order=${order.id}`} className="pn-code">{order.code}</Link></td>
                  <td>{order.dateLabel}</td>
                  <td>{fa(order.itemCount)} کالا</td>
                  <td><span className="pn-money"><strong>{money(order.total)}</strong><small>تومان</small></span></td>
                  <td><StatusPill statusId={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
