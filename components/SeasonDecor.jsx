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

/* ---------- روز دختر: چند گل، قلب و برق آرام و کم‌رنگ روی هیرو؛ بدون انیمیشن ورود ---------- */
function Daisy() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g fill="#fff" stroke="#f29bbb" strokeWidth="1.6">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <ellipse key={angle} cx="32" cy="12.5" rx="7.2" ry="11.5" transform={`rotate(${angle} 32 32)`} />
        ))}
      </g>
      <circle cx="32" cy="32" r="8.5" fill="#ffb86b" stroke="#f29bbb" strokeWidth="1.6" />
    </svg>
  );
}

function Heart() {
  return (
    <svg viewBox="0 0 64 60" aria-hidden="true" focusable="false">
      <path d="M32 57C10 41 3 29 3 19 3 10 10 3 19 3c6 0 10 3 13 8 3-5 7-8 13-8 9 0 16 7 16 16 0 10-7 22-29 38z" fill="#ff8fb8" />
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

const DG_SHAPES = { daisy: Daisy, heart: Heart, sparkle: Sparkle };
// [شکل، چپ٪، بالا٪، اندازه‌ی px، تاخیر ثانیه]؛ همه کنار لبه‌ها تا به متن هیرو نچسبند.
const DG_SKY = [
  ["daisy", 4, 12, 44, 0],
  ["sparkle", 14, 34, 18, 1.2],
  ["heart", 90, 14, 30, 0.6],
  ["sparkle", 82, 40, 22, 2.1],
  ["daisy", 93, 62, 36, 1.6],
  ["heart", 6, 66, 26, 2.6],
];

function DaughterDecor() {
  return (
    <div className="dg-sky" aria-hidden="true">
      {DG_SKY.map(([shape, x, y, size, delay], index) => {
        const Shape = DG_SHAPES[shape];
        return (
          <span key={index} className="dg-item" data-shape={shape} style={{ "--x": `${x}%`, "--y": `${y}%`, "--size": `${size}px`, "--delay": `${delay}s` }}>
            <Shape />
          </span>
        );
      })}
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
      </div>
    </div>
  );
}
