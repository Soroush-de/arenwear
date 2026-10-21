import { useId } from "react";
import { Crown, Gem, Minus, Star } from "lucide-react";

const MEDAL_LOOK = {
  bronze: { from: "#f0b389", to: "#a35f2d", Icon: Star },
  silver: { from: "#f4f5f9", to: "#9096a5", Icon: Star },
  gold: { from: "#ffe58a", to: "#d99a00", Icon: Crown },
  diamond: { from: "#c4f4ff", to: "#3f9bff", Icon: Gem },
};
const NO_MEDAL_LOOK = { from: "#3a3a3f", to: "#2a2a2e", Icon: Minus };

/** مدال با روبان. medal: { id, label } یا null (بدون مدال). size بر حسب پیکسل (عرض). */
export default function MedalBadge({ medal, size = 48, showLabel = false }) {
  const gradientId = `medal-${useId().replace(/:/g, "")}`;
  const look = (medal && MEDAL_LOOK[medal.id]) || NO_MEDAL_LOOK;
  const { Icon } = look;
  const label = medal ? `مدال ${medal.label}` : "بدون مدال";

  return (
    <span className="pn-medal" data-medal={medal?.id ?? "none"} style={{ "--size": `${size}px` }} title={label}>
      <span className="pn-medal-art">
        <svg viewBox="0 0 64 80" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={look.from} />
              <stop offset="1" stopColor={look.to} />
            </linearGradient>
          </defs>
          {medal && (
            <>
              <polygon points="14,0 30,0 34,34 20,40" fill="#e11d2e" opacity="0.9" />
              <polygon points="50,0 34,0 30,34 44,40" fill="#1f6fc7" opacity="0.9" />
            </>
          )}
          <circle cx="32" cy="48" r="22" fill={`url(#${gradientId})`} />
          <circle cx="32" cy="48" r="17" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
        </svg>
        <Icon className="pn-medal-icon" size={Math.round(size * 0.34)} aria-hidden="true" />
      </span>
      {showLabel && <span className="pn-medal-label">{label}</span>}
    </span>
  );
}
