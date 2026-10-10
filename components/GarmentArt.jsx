import { useId } from "react";

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
function parse(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function shade(hex, amt) {
  const [r, g, b] = parse(hex);
  const t = amt < 0 ? 0 : 255;
  const a = Math.abs(amt);
  const m = (c) => clamp(c + (t - c) * a);
  return `#${[m(r), m(g), m(b)].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
const lum = (hex) => {
  const [r, g, b] = parse(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

const SEAM = "rgba(0,0,0,.26)";

function Mark({ x, y, ink, anchor = "middle", size = 15 }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="900" letterSpacing="1.5" fill={ink} opacity=".9" transform={`skewX(-10) translate(${y * 0.176} 0)`}>
      AREN
    </text>
  );
}

function Shapes({ type, fill, c, ink, accent }) {
  const dk = shade(c, -0.28);
  const sleeveBody = "M140 66 L92 86 L44 138 L80 172 L110 148 L110 338 Q200 350 290 338 L290 148 L320 172 L356 138 L308 86 L260 66 Q200 126 140 66 Z";
  const longBody = "M140 66 L92 84 L40 300 L78 312 L112 170 L112 338 Q200 350 288 338 L288 170 L322 312 L360 300 L308 84 L260 66 Q200 126 140 66 Z";
  switch (type) {
    case "tshirt":
      return (
        <>
          <path d={sleeveBody} fill={fill} />
          <path d="M110 148 L130 82 M290 148 L270 82" stroke={SEAM} strokeWidth="2" fill="none" />
          <path d="M44 138 L80 172 M356 138 L320 172" stroke={accent} strokeWidth="7" fill="none" />
          <path d="M140 66 Q200 126 260 66" fill="none" stroke={dk} strokeWidth="9" strokeLinecap="round" />
          <path d="M116 328 Q200 340 284 328" fill="none" stroke={SEAM} strokeWidth="2" />
          <Mark x={252} y={176} ink={ink} size={14} />
        </>
      );
    case "polo":
      return (
        <>
          <path d={sleeveBody} fill={fill} />
          <path d="M110 148 L130 82 M290 148 L270 82" stroke={SEAM} strokeWidth="2" fill="none" />
          <path d="M44 138 L80 172 M356 138 L320 172" stroke={accent} strokeWidth="7" fill="none" />
          <path d="M140 66 L176 56 L200 104 L174 120 Z" fill={dk} />
          <path d="M260 66 L224 56 L200 104 L226 120 Z" fill={dk} />
          <path d="M200 104 L200 190" stroke={SEAM} strokeWidth="3" />
          <circle cx="200" cy="130" r="3.5" fill={ink} opacity=".7" />
          <circle cx="200" cy="158" r="3.5" fill={ink} opacity=".7" />
          <Mark x={252} y={196} ink={ink} size={13} />
        </>
      );
    case "longsleeve":
      return (
        <>
          <path d={longBody} fill={fill} />
          <path d="M112 170 L132 82 M288 170 L268 82" stroke={SEAM} strokeWidth="2" fill="none" />
          <path d="M40 300 L78 312 M360 300 L322 312" stroke={accent} strokeWidth="8" fill="none" />
          <path d="M140 66 Q200 126 260 66" fill="none" stroke={dk} strokeWidth="9" strokeLinecap="round" />
          <path d="M60 150 L100 160 M340 150 L300 160" stroke={ink} strokeOpacity=".2" strokeWidth="3" />
          <Mark x={252} y={180} ink={ink} size={14} />
        </>
      );
    case "hoodie":
      return (
        <>
          <path d="M146 72 Q148 18 200 16 Q252 18 254 72 Q200 134 146 72 Z" fill={dk} />
          <path d={longBody} fill={fill} />
          <path d="M146 72 Q200 134 254 72" fill="none" stroke={dk} strokeWidth="6" />
          <path d="M112 170 L132 82 M288 170 L268 82" stroke={SEAM} strokeWidth="2" fill="none" />
          <path d="M40 300 L78 312 M360 300 L322 312" stroke={dk} strokeWidth="10" fill="none" />
          <path d="M184 112 L182 176 M216 112 L218 176" stroke={ink} strokeOpacity=".65" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M138 268 L262 268 L280 324 L120 324 Z" fill="none" stroke={SEAM} strokeWidth="2.5" />
          <path d="M112 326 Q200 338 288 326" fill="none" stroke={dk} strokeWidth="8" />
          <Mark x={252} y={234} ink={ink} size={13} />
        </>
      );
    case "leggings":
      return (
        <>
          <path d="M122 40 L278 40 L298 124 L264 362 L214 362 L200 150 L186 362 L136 362 L102 124 Z" fill={fill} />
          <path d="M122 40 L278 40 L282 72 L118 72 Z" fill={dk} />
          <path d="M200 72 L200 150" stroke={SEAM} strokeWidth="2.5" />
          <path d="M113 112 L143 356 M287 112 L257 356" stroke={accent} strokeWidth="5" fill="none" />
          <Mark x={248} y={102} ink={ink} size={12} />
        </>
      );
    case "shorts":
      return (
        <>
          <path d="M116 88 L284 88 L304 268 L214 282 L200 176 L186 282 L96 268 Z" fill={fill} />
          <path d="M116 88 L284 88 L286 118 L114 118 Z" fill={dk} />
          <path d="M192 118 L188 156 M208 118 L212 156" stroke={ink} strokeOpacity=".65" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M108 134 L100 262 M292 134 L300 262" stroke={accent} strokeWidth="5" fill="none" />
          <Mark x={250} y={170} ink={ink} size={12} />
        </>
      );
    case "shoes":
      return (
        <>
          <path d="M52 262 Q52 196 98 190 L150 184 Q176 150 214 170 L246 196 Q312 206 346 236 Q366 252 364 276 L364 290 L52 290 Z" fill={fill} />
          <path d="M150 184 Q140 150 170 144 Q200 140 214 170 Z" fill={dk} />
          <path d="M178 198 L200 216 M196 186 L218 204 M214 176 L236 194" stroke={ink} strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" />
          <path d="M300 214 Q350 226 360 262" fill="none" stroke={SEAM} strokeWidth="2.5" />
          <path d="M92 252 Q180 266 262 214" fill="none" stroke={accent} strokeWidth="9" strokeLinecap="round" />
          <path d="M40 286 L370 286 Q376 324 340 328 L74 328 Q40 328 40 286 Z" fill="#f1efe9" stroke={SEAM} strokeWidth="2" />
          <path d="M46 306 L368 306" stroke={accent} strokeWidth="5" />
        </>
      );
    case "socks":
      return (
        <>
          <path d="M150 44 L252 44 L252 214 Q336 222 344 290 Q346 336 290 338 L176 338 Q138 338 138 296 Z" fill={fill} />
          <path d="M150 44 L252 44 L252 82 L150 82 Z" fill={dk} />
          <path d="M150 58 L252 58 M150 70 L252 70" stroke={SEAM} strokeWidth="2" />
          <path d="M150 104 L252 104 L252 118 L150 118 Z" fill={accent} />
          <path d="M150 128 L252 128 L252 134 L150 134 Z" fill={accent} opacity=".7" />
          <path d="M300 236 Q344 252 344 290 Q344 336 296 338 L290 300 Z" fill={dk} opacity=".55" />
          <Mark x={201} y={178} ink={ink} size={14} />
        </>
      );
    case "cap":
      return (
        <>
          <path d="M92 252 Q90 112 208 108 Q324 112 322 252 Z" fill={fill} />
          <path d="M208 108 L208 250 M150 124 Q138 190 150 250 M266 124 Q278 190 266 250" fill="none" stroke={SEAM} strokeWidth="2.5" />
          <path d="M64 256 Q200 232 346 256 Q356 290 244 296 Q132 298 64 256 Z" fill={dk} />
          <path d="M92 250 L322 250" stroke={accent} strokeWidth="6" />
          <circle cx="208" cy="108" r="8" fill={dk} />
          <Mark x={208} y={206} ink={ink} size={20} />
        </>
      );
    case "bag":
    default:
      return (
        <>
          <path d="M128 152 Q128 84 200 84 Q272 84 272 152" fill="none" stroke={dk} strokeWidth="13" strokeLinecap="round" />
          <path d="M58 176 Q58 146 90 146 L310 146 Q342 146 342 176 L342 292 Q342 324 310 324 L90 324 Q58 324 58 292 Z" fill={fill} />
          <path d="M70 178 L330 178" stroke={SEAM} strokeWidth="2.5" />
          <path d="M262 208 L330 208 L330 302 L262 302 Z" fill="none" stroke={SEAM} strokeWidth="2.5" />
          <path d="M58 254 L342 254" stroke={accent} strokeWidth="8" />
          <Mark x={150} y={226} ink={ink} size={22} />
        </>
      );
  }
}

// تصویر گرافیکی جایگزین عکس محصول. بعداً کافی است در ProductCard و ProductView به‌جای این کامپوننت <Image> بگذارید.
export default function GarmentArt({ type, color = "#17171a", accent = "#ee2a3b", label = "" }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = `g${raw}`;
  const bright = lum(color) > 0.62;
  const ink = bright ? "#17171a" : "#f1efe9";
  // اگر رنگ لباس با رنگ تأکیدی یکی بود (مثلاً قرمز روی قرمز) تأکید را مشکی می‌کنیم
  const acc = Math.abs(lum(color) - lum(accent)) < 0.12 ? "#17171a" : accent;
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={label || "تصویر محصول"} className="art" focusable="false">
      <defs>
        <linearGradient id={g} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={shade(color, 0.22)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.3)} />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="372" rx="118" ry="9" fill="#000" opacity=".16" />
      <Shapes type={type} fill={`url(#${g})`} c={color} ink={ink} accent={acc} />
    </svg>
  );
}
