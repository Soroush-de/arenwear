"use client";

// ابزارهای مشترک نمودارها (بر پایه‌ی recharts). رنگ‌ها از توکن‌های پنل می‌آیند، پس با تم تیره/روشن خودکار عوض می‌شوند.
import { fa, money } from "@/lib/format";

/** ترتیب ثابت رنگ سری‌ها؛ هیچ‌وقت چرخشی استفاده نمی‌شود. */
export const SERIES = [
  "var(--pn-accent)",
  "var(--pn-tone-info)",
  "var(--pn-tone-violet)",
  "var(--pn-tone-warning)",
  "var(--pn-tone-success)",
  "var(--pn-tone-neutral)",
];

export const TONE_VAR = {
  info: "var(--pn-tone-info)",
  warning: "var(--pn-tone-warning)",
  violet: "var(--pn-tone-violet)",
  success: "var(--pn-tone-success)",
  danger: "var(--pn-tone-danger)",
  neutral: "var(--pn-tone-neutral)",
};

export const GRID_STROKE = "var(--pn-border)";
export const AXIS_TICK = { fill: "var(--pn-muted)", fontSize: 12 };

const decimal = (value) => fa(String(value).replace(".", "٫"));

/** عدد فشرده برای محور: ۱۲٫۵ م / ۳۰۰ هزار / ۱٫۲ میلیارد */
export function compact(value) {
  const abs = Math.abs(value);
  if (abs >= 1e9) return `${decimal(+(value / 1e9).toFixed(1))} میلیارد`;
  if (abs >= 1e6) return `${decimal(+(value / 1e6).toFixed(1))} م`;
  if (abs >= 1e3) return `${decimal(Math.round(value / 1e3))} هزار`;
  return fa(Math.round(value));
}

export const truncate = (text, max = 14) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export function ChartCard({ title, subtitle, legend, className = "", children }) {
  return (
    <section className={`pn-card pn-chart-card ${className}`}>
      <header className="pn-chart-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {legend && <ChartLegend items={legend} />}
      </header>
      {children}
    </section>
  );
}

/** راهنما: برای ≥۲ سری همیشه دیده می‌شود تا هویت فقط با رنگ منتقل نشود. items: [{ label, color }] */
export function ChartLegend({ items }) {
  return (
    <ul className="pn-legend" aria-label="راهنمای نمودار">
      {items.map((item) => (
        <li key={item.label}>
          <span className="pn-legend-dot" style={{ background: item.color }} aria-hidden="true" />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** تولتیپ مشترک. rows(payload) می‌تواند ردیف‌های دلخواه بدهد؛ پیش‌فرض: نام و مبلغ هر سری. */
export function ChartTooltip({ active, payload, label, unit = "تومان", format = money, heading, showTotal = false }) {
  if (!active || !payload?.length) return null;
  const entries = payload.filter((entry) => entry.value !== undefined && entry.value !== null);
  return (
    <div className="pn-tooltip" role="status">
      <strong>{heading ?? label ?? entries[0]?.payload?.name}</strong>
      {entries.map((entry) => (
        <p key={entry.dataKey ?? entry.name}>
          <span className="pn-legend-dot" style={{ background: entry.color ?? entry.payload?.fill }} aria-hidden="true" />
          <span>{entry.name}</span>
          <b>
            {format(entry.value)} {unit}
          </b>
        </p>
      ))}
      {showTotal && entries.length > 1 && (
        <p className="pn-tooltip-total">
          <span>مجموع</span>
          <b>
            {format(entries.reduce((total, entry) => total + entry.value, 0))} {unit}
          </b>
        </p>
      )}
    </div>
  );
}
