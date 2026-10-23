// تزئین‌های مناسبتی سایت مشتری. فقط HTML/SVG و CSS؛ جاوااسکریپت ندارد (استایل در app/season.css).
// هالووین و روز دختر تزئین دارند؛ بلک فرایدی فقط با رنگ و CSS کار می‌کند.

function Bat() {
  const wing = "M55 27C62 14 78 10 98 16C92 20 92 26 90 32C86 28 82 28 78 34C74 28 68 28 64 36C60 34 57 32 55 30Z";
  return (
    <svg className="hw-bat" viewBox="0 0 100 46" aria-hidden="true" focusable="false">
      <g className="hw-wing hw-wing-r"><path d={wing} /></g>
      <g className="hw-wing hw-wing-l"><path d={wing} transform="translate(100 0) scale(-1 1)" /></g>
      <path d="M50 41C46 37 45 31 44 26L42 17L47 21H53L58 17L56 26C55 31 54 37 50 41Z" />
    </svg>
  );
}

function Pumpkin() {
  return (
    <svg viewBox="0 0 64 66" aria-hidden="true" focusable="false">
      <path d="M30 14c0-5 2-9 7-11 0 4 0 7 3 10z" fill="#4c8a26" />
      <ellipse cx="32" cy="40" rx="29" ry="24" fill="#ff7a18" />
      <ellipse cx="17" cy="40" rx="12" ry="23" fill="#e8620c" />
      <ellipse cx="47" cy="40" rx="12" ry="23" fill="#e8620c" />
      <ellipse cx="32" cy="40" rx="9" ry="24" fill="#ff922e" />
      <path d="M16 36l8-7 5 8zM48 36l-8-7-5 8z" fill="#ffe45c" />
      <path d="M17 48l6 4 4-5 5 5 5-5 4 5 6-4-3 9c-4 3-7 4-12 4s-8-1-12-4z" fill="#ffe45c" />
    </svg>
  );
}

// نقطه‌ی پایان هر خفاش (vw، vh نسبت به مرکز ماه)، تاخیر، اندازه‌ی نهایی. ثابت‌اند تا هر بار یک‌جور اجرا شوند.
const BURST = [
  [-46, -38, 0.0, 2.4], [40, -42, 0.05, 2.1], [-18, -46, 0.12, 1.5], [22, -30, 0.18, 2.6],
  [-52, -10, 0.1, 3.1], [50, -6, 0.22, 2.8], [-34, 14, 0.3, 2.2], [34, 20, 0.26, 3.4],
  [-8, -22, 0.34, 1.2], [8, -50, 0.4, 1.8], [-48, 30, 0.38, 2.9], [46, 34, 0.46, 2.4],
  [-24, 40, 0.5, 3.6], [26, -12, 0.55, 1.4], [0, 10, 0.6, 4.2], [-40, -26, 0.64, 1.6],
];
// خفاش‌های ساکن بالای هیرو: موقعیت (درصد)، اندازه، تاخیر
const AMBIENT = [
  [8, 12, 34, 0], [70, 8, 26, 2.2], [32, 22, 20, 4.1], [88, 26, 30, 1.2],
];
const HANG = [
  { at: "7%", string: 26, size: 40, delay: "0s" },
  { at: "17%", string: 54, size: 52, delay: "-1.6s" },
  { at: "52%", string: 42, size: 46, delay: "-0.8s" },
  { at: "93%", string: 22, size: 36, delay: "-2.4s" },
];

/* ---------- روز دختر ---------- */
function Daisy({ petal = "#fff", core = "#ffb86b" }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g fill={petal} stroke="#f29bbb" strokeWidth="1.6">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <ellipse key={a} cx="32" cy="12.5" rx="7.2" ry="11.5" transform={`rotate(${a} 32 32)`} />
        ))}
      </g>
      <circle cx="32" cy="32" r="8.5" fill={core} stroke="#f29bbb" strokeWidth="1.6" />
      <circle cx="29.5" cy="29.5" r="2.4" fill="#fff" opacity=".7" />
    </svg>
  );
}

function Heart({ fill = "#ff6f9f" }) {
  return (
    <svg viewBox="0 0 64 60" aria-hidden="true" focusable="false">
      <path d="M32 57C10 41 3 29 3 19 3 10 10 3 19 3c6 0 10 3 13 8 3-5 7-8 13-8 9 0 16 7 16 16 0 10-7 22-29 38z" fill={fill} />
      <path d="M14 15c1-4 4-6 8-6" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".65" />
    </svg>
  );
}

function Sparkle() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M20 0c1.6 11 4 16 20 20-16 4-18.4 9-20 20-1.6-11-4-16-20-20C16 16 18.4 11 20 0z" fill="#fff" />
    </svg>
  );
}

function Butterfly({ a = "#ff8fb8", b = "#c79bf0" }) {
  return (
    <svg className="dg-bfly" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <g className="dg-wing dg-wing-r">
        <path d="M32 24C40 6 58 2 62 12c3 9-8 16-30 12z" fill={a} />
        <path d="M32 26c14 0 24 8 20 17-3 6-14 4-20-17z" fill={b} />
      </g>
      <g className="dg-wing dg-wing-l">
        <path d="M32 24C24 6 6 2 2 12c-3 9 8 16 30 12z" fill={a} />
        <path d="M32 26C18 26 8 34 12 43c3 6 14 4 20-17z" fill={b} />
      </g>
      <rect x="30.5" y="14" width="3" height="26" rx="1.5" fill="#7a3b62" />
    </svg>
  );
}

const HEART_COLORS = ["#ff6f9f", "#c79bf0", "#ffb38a", "#ff8fb8"];
const DG_HANG = [
  { at: "6%", string: 24, size: 38, delay: "0s", kind: 0 },
  { at: "16%", string: 52, size: 46, delay: "-1.4s", kind: 1 },
  { at: "52%", string: 40, size: 42, delay: "-0.7s", kind: 2 },
  { at: "93%", string: 22, size: 34, delay: "-2.2s", kind: 3 },
];
// گل‌ها و قلب‌های شناور بالای هیرو: موقعیت (درصد)، اندازه، تاخیر، نوع (0 دیزی، 1 قلب، 2 برق)
const DG_FLOAT = [
  [8, 14, 46, 0, 0], [78, 10, 34, 1.2, 1], [30, 26, 22, 2.4, 2], [88, 34, 52, 0.6, 0],
  [14, 44, 28, 3.1, 1], [64, 30, 20, 1.8, 2], [48, 8, 30, 2.8, 0], [92, 56, 24, 0.3, 2],
];
const DG_BFLY = [
  [18, 30, 46, 0, "#ff8fb8", "#c79bf0"],
  [72, 40, 40, 1.6, "#ffb38a", "#ff8fb8"],
];
// نقطه‌ی پایان هر گل/قلب در انیمیشن ورود (vw، vh نسبت به مرکز)، تاخیر، اندازه، نوع
const DG_BURST = [
  [-46, -36, 0.0, 1.5, 0], [42, -40, 0.05, 1.3, 1], [-20, -46, 0.12, 1.0, 0], [24, -30, 0.18, 1.6, 1],
  [-52, -8, 0.1, 1.8, 1], [50, -4, 0.22, 1.6, 0], [-34, 16, 0.3, 1.3, 0], [34, 22, 0.26, 1.9, 1],
  [-8, -22, 0.34, 0.8, 0], [8, -50, 0.4, 1.1, 1], [-48, 30, 0.38, 1.7, 1], [46, 34, 0.46, 1.4, 0],
  [-24, 40, 0.5, 2.0, 0], [26, -12, 0.55, 0.9, 1], [0, 14, 0.6, 2.2, 0], [-40, -24, 0.64, 1.0, 1],
];

function DaughterDecor() {
  return (
    <div className="dg-decor" aria-hidden="true">
      <div className="dg-hang">
        {DG_HANG.map((item, i) => (
          <span key={i} className="dg-hung" style={{ "--at": item.at, "--string": `${item.string}px`, "--size": `${item.size}px`, "--delay": item.delay }}>
            {item.kind === 1 ? <Daisy /> : <Heart fill={HEART_COLORS[item.kind]} />}
          </span>
        ))}
      </div>
      <div className="dg-sky">
        {DG_FLOAT.map(([x, y, size, delay, kind], i) => (
          <span key={i} className="dg-float" data-kind={kind} style={{ "--x": `${x}%`, "--y": `${y}%`, "--size": `${size}px`, "--delay": `${delay}s` }}>
            {kind === 0 ? <Daisy /> : kind === 1 ? <Heart fill={HEART_COLORS[i % 4]} /> : <Sparkle />}
          </span>
        ))}
        {DG_BFLY.map(([x, y, size, delay, a, b], i) => (
          <span key={i} className="dg-fly" style={{ "--x": `${x}%`, "--y": `${y}%`, "--size": `${size}px`, "--delay": `${delay}s` }}>
            <Butterfly a={a} b={b} />
          </span>
        ))}
      </div>
      <div className="dg-intro">
        <span className="dg-bloom">
          <Daisy core="#ff8fb8" />
        </span>
        {DG_BURST.map(([tx, ty, delay, size, kind], i) => (
          <span key={i} className="dg-burst" style={{ "--tx": `${tx}vw`, "--ty": `${ty}vh`, "--delay": `${delay}s`, "--s": size }}>
            {kind === 0 ? <Daisy /> : <Heart fill={HEART_COLORS[i % 4]} />}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SeasonDecor({ season }) {
  if (season === "daughter") return <DaughterDecor />;
  if (season !== "halloween") return null;
  return (
    <div className="hw-decor" aria-hidden="true">
      <div className="hw-hang">
        {HANG.map((item, i) => (
          <span key={i} className="hw-hung" style={{ "--at": item.at, "--string": `${item.string}px`, "--size": `${item.size}px`, "--delay": item.delay }}>
            <Pumpkin />
          </span>
        ))}
      </div>
      <div className="hw-sky">
        {AMBIENT.map(([x, y, size, delay], i) => (
          <span key={i} className="hw-fly" style={{ "--x": `${x}%`, "--y": `${y}%`, "--size": `${size}px`, "--delay": `${delay}s` }}>
            <Bat />
          </span>
        ))}
      </div>
      <div className="hw-intro">
        <span className="hw-moon" />
        {BURST.map(([tx, ty, delay, size], i) => (
          <span key={i} className="hw-burst" style={{ "--tx": `${tx}vw`, "--ty": `${ty}vh`, "--delay": `${delay}s`, "--s": size }}>
            <Bat />
          </span>
        ))}
      </div>
    </div>
  );
}
