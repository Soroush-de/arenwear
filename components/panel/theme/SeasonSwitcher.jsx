"use client";

import { useRef, useState, useTransition } from "react";
import { BadgePercent, Check, Flower2, Ghost, Store, TriangleAlert } from "lucide-react";
import { useDialog } from "@/components/useDialog";
import { setSeasonAction } from "@/app/(panel)/panel/(secured)/theme/actions";

const OPTIONS = [
  {
    id: "normal",
    label: "عادی",
    Icon: Store,
    text: "ظاهر همیشگی آرن: قرمز و مشکی.",
    changes: ["سایت به رنگ‌ها و ظاهر همیشگی برمی‌گردد.", "کدوها، خفاش‌ها و تزئین‌های مناسبتی برداشته می‌شوند."],
  },
  {
    id: "halloween",
    label: "مناسب هالووین",
    Icon: Ghost,
    text: "شب بنفش، نارنجی کدویی، کدوهای آویزان از هدر و خفاش‌ها.",
    changes: [
      "رنگ‌های سایت و پارچه‌ی هیرو بنفش و نارنجی می‌شوند.",
      "از هدر کدوهای آویزان، و روی هیرو خفاش‌های پرنده اضافه می‌شود.",
      "هر مشتری در اولین ورود، یک انیمیشن کوتاه ورود خفاش‌ها می‌بیند.",
      "پس‌زمینه‌ی عکس محصول‌ها حال‌وهوای هالووین می‌گیرد؛ خود محصول واضح می‌ماند.",
      "حالت روشن سایت در این مدت غیرفعال است.",
    ],
  },
  {
    id: "daughter",
    label: "مناسب روز دختر",
    Icon: Flower2,
    text: "صورتی و یاسی روشن، دیزی‌ها، قلب‌های آویزان و پروانه.",
    changes: [
      "رنگ‌های سایت صورتی پودری، یاسی و هلویی می‌شوند و گوشه‌ها گردتر.",
      "از هدر قلب و گل آویزان، و روی هیرو دیزی، قلب، برق و پروانه‌ی متحرک اضافه می‌شود.",
      "هر مشتری در اولین ورود، یک انیمیشن کوتاه ورود گل و قلب می‌بیند.",
      "نوار متحرک زیر هیرو «HAPPY DAUGHTER’S DAY» می‌شود و پس‌زمینه‌ی عکس محصول‌ها دیزی می‌گیرد.",
      "حالت تیره‌ی سایت در این مدت غیرفعال است.",
    ],
  },
  {
    id: "blackfriday",
    label: "مناسب بلک فرایدی",
    Icon: BadgePercent,
    text: "مشکی خالص با زردِ هشدار. نسخه‌ی اولیه.",
    badge: "نسخه‌ی اولیه",
    changes: ["رنگ‌های سایت مشکی و زرد می‌شوند و زیر هدر نوار زرد و مشکی می‌آید.", "حالت روشن سایت در این مدت غیرفعال است."],
  },
];

const byId = (id) => OPTIONS.find((option) => option.id === id);

export default function SeasonSwitcher({ current }) {
  const [active, setActive] = useState(current);
  const [target, setTarget] = useState(null); // گزینه‌ای که منتظر تایید است
  const [feedback, setFeedback] = useState(null);
  const [isSaving, startSaving] = useTransition();
  const cancelRef = useRef(null);

  const close = () => !isSaving && setTarget(null);
  const dialogRef = useDialog({ open: Boolean(target), onClose: close, initialFocus: cancelRef });

  function confirm() {
    const next = target.id;
    startSaving(async () => {
      const result = await setSeasonAction(next);
      if (result.ok) {
        setActive(next);
        setFeedback({ isError: false, text: `تم «${byId(next).label}» روی سایت اعمال شد. مشتری‌ها همین الان آن را می‌بینند.` });
      } else {
        setFeedback({ isError: true, text: result.message });
      }
      setTarget(null);
    });
  }

  const isNormalTarget = target?.id === "normal";

  return (
    <div className="pn-page">
      <header className="pn-page-head">
        <h1>تم سایت</h1>
        <p>ظاهر سایتِ مشتری‌ها را برای مناسبت‌ها عوض کن. تا وقتی دوباره «عادی» را انتخاب نکنی، همین تم می‌ماند.</p>
      </header>

      <p className="pn-banner" role="status">
        <TriangleAlert size={16} aria-hidden="true" />
        تغییر تم برای همه‌ی مشتری‌ها و فوری اعمال می‌شود. محصول‌ها، قیمت‌ها و سفارش‌ها هیچ تغییری نمی‌کنند.
      </p>

      <div className="pn-theme-grid" role="radiogroup" aria-label="تم سایت">
        {OPTIONS.map(({ id, label, Icon, text, badge }) => {
          const isActive = id === active;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={isActive}
              className="pn-card pn-theme-card"
              data-season={id}
              data-active={isActive ? "true" : undefined}
              onClick={() => !isActive && setTarget(byId(id))}
            >
              <span className="pn-theme-icon">
                <Icon size={26} aria-hidden="true" />
              </span>
              <strong>{label}</strong>
              <small>{text}</small>
              <span className="pn-theme-state">
                {isActive ? (
                  <>
                    <Check size={14} aria-hidden="true" /> فعال روی سایت
                  </>
                ) : (
                  badge ?? "انتخاب"
                )}
              </span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <p className="pn-feedback" data-error={feedback.isError ? "true" : undefined} role="status">
          {feedback.isError ? <TriangleAlert size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
          {feedback.text}
          {!feedback.isError && (
            <>
              {" "}
              <a href="/" target="_blank" rel="noopener">
                دیدن سایت
              </a>
            </>
          )}
        </p>
      )}

      {target && (
        <div className="pn-modal-scrim" onMouseDown={(event) => event.target === event.currentTarget && close()}>
          <div ref={dialogRef} className="pn-modal" role="alertdialog" aria-modal="true" aria-labelledby="pn-modal-title" aria-describedby="pn-modal-desc">
            <h2 id="pn-modal-title">{isNormalTarget ? "برگردانی سایت به حالت عادی؟" : `اعمال تم «${target.label}» روی سایت؟`}</h2>
            <p id="pn-modal-desc" className="pn-modal-warning">
              <TriangleAlert size={18} aria-hidden="true" />
              <span>
                با تایید، ظاهر سایتِ <b>همه‌ی مشتری‌ها</b> همین الان تغییر می‌کند و تا وقتی تم را دوباره عوض نکنی همین‌طور می‌ماند.
              </span>
            </p>
            <ul className="pn-modal-list">
              {target.changes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div className="pn-modal-actions">
              <button type="button" className="pn-button" onClick={confirm} disabled={isSaving}>
                {isSaving ? "در حال اعمال…" : isNormalTarget ? "بله، عادی شود" : "بله، اعمال شود"}
              </button>
              <button type="button" ref={cancelRef} className="pn-button" data-variant="ghost" onClick={close} disabled={isSaving}>
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
