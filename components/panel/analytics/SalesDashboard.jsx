"use client";

import { Database, Boxes, Lightbulb, SearchX, ShoppingBag, Ticket, TrendingUp, Truck, UserPlus, Users, Wallet, Ban, Zap } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import KpiCard from "./KpiCard";
import RangeTabs from "./RangeTabs";
import { AXIS_TICK, ChartCard, ChartTooltip, GRID_STROKE, SERIES, TONE_VAR, compact, truncate } from "./chart-kit";
import { getOrderStatus } from "@/lib/panel/order-status";
import { fa, money } from "@/lib/format";

const CHART_HEIGHT = 280;
const TOP_PRODUCTS_SHOWN = 6;
const percent = (value) => `${fa(Math.round(value))}٪`;
const countFormat = (value) => fa(value);

function EmptyState() {
  return (
    <div className="pn-card pn-empty">
      <span className="pn-empty-icon">
        <SearchX size={28} aria-hidden="true" />
      </span>
      <h2>در این بازه فروشی ثبت نشده</h2>
      <p>بازه‌ی زمانی را بازتر کن یا منتظر سفارش‌های جدید باش.</p>
    </div>
  );
}

function TrendChart({ trend }) {
  const isWeekly = trend.granularity === "week";
  return (
    <ChartCard
      title="روند فروش؛ مشتری جدید در برابر برگشتی"
      subtitle={isWeekly ? "جمع هفتگی (تومان)" : "جمع روزانه (تومان)"}
      legend={[
        { label: "مشتری برگشتی", color: SERIES[0] },
        { label: "مشتری جدید", color: SERIES[1] },
      ]}
      className="pn-chart-wide"
    >
      <div className="pn-chart" dir="ltr" style={{ height: CHART_HEIGHT }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend.points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={24} />
            <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={64} tickFormatter={compact} />
            <Tooltip content={<ChartTooltip showTotal />} cursor={{ stroke: "var(--pn-border-strong)" }} />
            <Area type="monotone" dataKey="returningRevenue" name="مشتری برگشتی" stackId="rev" stroke={SERIES[0]} strokeWidth={2} fill={SERIES[0]} fillOpacity={0.22} />
            <Area type="monotone" dataKey="newRevenue" name="مشتری جدید" stackId="rev" stroke={SERIES[1]} strokeWidth={2} fill={SERIES[1]} fillOpacity={0.22} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

function StatusDonut({ statuses }) {
  const total = statuses.reduce((sum, status) => sum + status.count, 0);
  const slices = statuses.map((status) => ({ ...status, fill: TONE_VAR[getOrderStatus(status.id).tone] }));
  return (
    <ChartCard title="وضعیت سفارش‌های این بازه" subtitle="همه‌ی سفارش‌ها، با لغوشده‌ها">
      <div className="pn-donut" dir="ltr">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Tooltip content={<ChartTooltip unit="سفارش" format={countFormat} />} />
            <Pie data={slices.filter((slice) => slice.count > 0)} dataKey="count" nameKey="label" innerRadius={62} outerRadius={90} paddingAngle={2} stroke="var(--pn-surface)" strokeWidth={2}>
              {slices.filter((slice) => slice.count > 0).map((slice) => (
                <Cell key={slice.id} fill={slice.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pn-donut-center">
          <strong>{fa(total)}</strong>
          <small>سفارش</small>
        </div>
      </div>
      <ul className="pn-legend pn-legend-list">
        {slices.map((slice) => (
          <li key={slice.id}>
            <span className="pn-legend-dot" style={{ background: slice.fill }} aria-hidden="true" />
            {slice.label}
            <b>{fa(slice.count)}</b>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}

function HorizontalBars({ data, color }) {
  return (
    <div className="pn-chart" dir="ltr" style={{ height: Math.max(180, data.length * 44 + 16) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }} barCategoryGap={10}>
          <CartesianGrid stroke={GRID_STROKE} horizontal={false} />
          <XAxis type="number" tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={compact} />
          <YAxis type="category" dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} width={84} tickFormatter={(name) => truncate(name, 12)} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--pn-hover)" }} />
          <Bar dataKey="revenue" name="فروش" fill={color} radius={[0, 4, 4, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ProductRanking({ products }) {
  const top = products.slice(0, TOP_PRODUCTS_SHOWN);
  const max = Math.max(1, ...top.map((product) => product.revenue));
  return (
    <ol className="pn-ranking">
      {top.map((product, index) => (
        <li key={product.key}>
          <span className="pn-ranking-index">{fa(index + 1)}</span>
          <div>
            <p>
              <strong>{product.name}</strong>
              <small>{fa(product.quantity)} عدد</small>
            </p>
            <span className="pn-ranking-bar" aria-hidden="true">
              <i style={{ width: `${(product.revenue / max) * 100}%` }} />
            </span>
          </div>
          <b>{compact(product.revenue)}</b>
        </li>
      ))}
    </ol>
  );
}

function WeekdayChart({ weekdays }) {
  const best = Math.max(...weekdays.map((day) => day.revenue));
  return (
    <ChartCard title="کدام روزهای هفته بیشتر می‌فروشیم؟" subtitle="جمع فروش به تفکیک روز هفته؛ روز اوج پررنگ‌تر است">
      <div className="pn-chart" dir="ltr" style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekdays} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} interval={0} tickFormatter={(label) => label.replace(/\u200c?شنبه$/, "") || "شنبه"} />
            <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={64} tickFormatter={compact} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--pn-hover)" }} />
            <Bar dataKey="revenue" name="فروش" radius={[4, 4, 0, 0]} maxBarSize={36}>
              {weekdays.map((day) => (
                <Cell key={day.label} fill={SERIES[0]} fillOpacity={day.revenue === best ? 1 : 0.45} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}

function BreakdownCard({ analytics }) {
  const { customerMix, shipping, coupons, kpis } = analytics;
  const revenue = kpis.revenue.value || 1;
  const newShare = (customerMix.newRevenue / revenue) * 100;
  return (
    <ChartCard title="ریزتحلیل مشتری، ارسال و تخفیف">
      <div className="pn-breakdown">
        <div>
          <h3>
            <UserPlus size={16} aria-hidden="true" /> سهم فروش از مشتری جدید و برگشتی
          </h3>
          <div className="pn-split" role="img" aria-label={`جدید ${percent(newShare)}، برگشتی ${percent(100 - newShare)}`}>
            <i style={{ width: `${newShare}%`, background: SERIES[1] }} />
            <i style={{ width: `${100 - newShare}%`, background: SERIES[0] }} />
          </div>
          <p className="pn-split-legend">
            <span><span className="pn-legend-dot" style={{ background: SERIES[1] }} /> جدید {percent(newShare)}</span>
            <span><span className="pn-legend-dot" style={{ background: SERIES[0] }} /> برگشتی {percent(100 - newShare)}</span>
          </p>
        </div>

        <div>
          <h3>
            <Truck size={16} aria-hidden="true" /> نوع ارسال
          </h3>
          <ul className="pn-mini-list">
            {shipping.map((method) => (
              <li key={method.id}>
                {method.id === "express" ? <Zap size={14} aria-hidden="true" /> : <Truck size={14} aria-hidden="true" />}
                <span>{method.label}</span>
                <b>{fa(method.orders)} سفارش</b>
                <small>{compact(method.revenue)} تومان</small>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>
            <Ticket size={16} aria-hidden="true" /> کد تخفیف
          </h3>
          <ul className="pn-mini-list">
            <li>
              <span>سفارش با کد تخفیف</span>
              <b>{fa(coupons.orderCount)}</b>
              <small>{percent(coupons.usageRate)} از سفارش‌ها</small>
            </li>
            <li>
              <span>مجموع تخفیف داده‌شده</span>
              <b>{compact(coupons.discountTotal)}</b>
              <small>تومان</small>
            </li>
          </ul>
        </div>
      </div>
    </ChartCard>
  );
}

export default function SalesDashboard({ analytics, ranges, storageKind, isTruncated }) {
  const { kpis, insights } = analytics;
  const hasSales = kpis.orderCount.value > 0;

  const cards = [
    { id: "revenue", kpi: "revenue", label: "جمع فروش", value: compact(kpis.revenue.value), unit: "تومان", Icon: Wallet, isHero: true, hint: "بدون لغوشده‌ها" },
    { id: "orders", kpi: "orderCount", label: "سفارش موفق", value: fa(kpis.orderCount.value), unit: "عدد", Icon: ShoppingBag },
    { id: "aov", kpi: "averageOrderValue", label: "میانگین هر سفارش", value: compact(kpis.averageOrderValue.value), unit: "تومان", Icon: TrendingUp },
    { id: "customers", kpi: "customerCount", label: "مشتری فعال", value: fa(kpis.customerCount.value), unit: "نفر", Icon: Users },
    { id: "items", kpi: "itemCount", label: "کالای فروخته‌شده", value: fa(kpis.itemCount.value), unit: "عدد", Icon: Boxes },
    { id: "cancel", kpi: "cancelRate", label: "نرخ لغو", value: percent(kpis.cancelRate.value), Icon: Ban, invert: true },
  ];

  return (
    <div className="pn-page">
      <header className="pn-page-head pn-head-row">
        <div>
          <h1>تحلیل فروش</h1>
          <p>فروش، پرفروش‌ها و رفتار خریداران آرن را در یک نگاه ببین.</p>
        </div>
        <RangeTabs activeId={ranges.activeId} />
      </header>

      {storageKind === "memory" && (
        <p className="pn-banner" role="status">
          <Database size={16} aria-hidden="true" />
          Redis وصل نیست؛ این آمار روی داده‌ی موقت (یا نمایشی) حساب شده است.
        </p>
      )}
      {isTruncated && (
        <p className="pn-banner" role="status">
          <Database size={16} aria-hidden="true" />
          فقط جدیدترین سفارش‌ها در تحلیل لحاظ شده‌اند؛ ارقام بازه‌های بلند ممکن است کمتر از واقعیت باشد.
        </p>
      )}

      {!hasSales ? (
        <EmptyState />
      ) : (
        <>
          {insights.length > 0 && (
            <ul className="pn-insights" aria-label="نکته‌های کلیدی">
              {insights.map((insight) => (
                <li key={insight.text} data-tone={insight.tone}>
                  <Lightbulb size={16} aria-hidden="true" />
                  {insight.text}
                </li>
              ))}
            </ul>
          )}

          <section className="pn-stats pn-kpis" aria-label="شاخص‌های کلیدی">
            {cards.map(({ kpi, ...card }, index) => (
              <KpiCard key={card.id} {...card} change={kpis[kpi].change} index={index} />
            ))}
          </section>

          <div className="pn-chart-grid">
            <TrendChart trend={analytics.trend} />
            <StatusDonut statuses={analytics.statuses} />
            <ChartCard title="دسته‌های پرفروش" subtitle="جمع فروش هر دسته (تومان)">
              <HorizontalBars data={analytics.categories} color={SERIES[0]} />
            </ChartCard>
            <ChartCard title="محصول‌های پرفروش" subtitle="بر اساس مبلغ فروش">
              <ProductRanking products={analytics.products} />
            </ChartCard>
            <WeekdayChart weekdays={analytics.weekdays} />
            <ChartCard title="شهرهای پرخرید" subtitle="جمع فروش به تفکیک شهر (تومان)">
              <HorizontalBars data={analytics.cities} color={SERIES[1]} />
            </ChartCard>
            <BreakdownCard analytics={analytics} />
          </div>
        </>
      )}
    </div>
  );
}
