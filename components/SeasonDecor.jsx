// تزئین‌های مناسبتی سایت مشتری. فقط HTML/SVG و CSS؛ جاوااسکریپت ندارد (استایل در app/season.css).
// فقط هالووین تزئین دارد؛ بلک فرایدی فقط با رنگ و CSS کار می‌کند.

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

export default function SeasonDecor({ season }) {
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
