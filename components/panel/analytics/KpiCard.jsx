import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { fa } from "@/lib/format";

/** نشانگر تغییر نسبت به بازه‌ی قبل. invert=true یعنی «کمتر بهتر است» (مثل نرخ لغو). */
export function DeltaBadge({ change, invert = false }) {
  if (change === null || change === undefined) return null;
  const rounded = Math.round(change);
  if (rounded === 0) return <span className="pn-delta" data-tone="neutral">بدون تغییر</span>;
  const isUp = rounded > 0;
  const isGood = invert ? !isUp : isUp;
  const Arrow = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="pn-delta" data-tone={isGood ? "success" : "danger"}>
      <Arrow size={14} aria-hidden="true" />
      {fa(Math.abs(rounded))}٪
      <span className="pn-visually-hidden">{isUp ? " افزایش" : " کاهش"} نسبت به بازه‌ی قبل</span>
    </span>
  );
}

export default function KpiCard({ label, value, unit, change, invert, Icon, isHero, hint, index = 0 }) {
  return (
    <article className="pn-stat pn-kpi" data-highlighted={isHero ? "true" : undefined} style={{ "--index": index }}>
      <span className="pn-stat-icon">
        <Icon size={20} aria-hidden="true" />
      </span>
      <div>
        <p className="pn-stat-label">{label}</p>
        <p className="pn-stat-value">
          <strong>{value}</strong>
          {unit && <small>{unit}</small>}
        </p>
        <p className="pn-stat-hint pn-kpi-foot">
          <DeltaBadge change={change} invert={invert} />
          {hint}
        </p>
      </div>
    </article>
  );
}
