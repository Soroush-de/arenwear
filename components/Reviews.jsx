"use client";

import { useEffect, useState } from "react";
import { TextArea } from "@heroui/react";
import Field from "./Field";
import { useCart } from "./CartProvider";
import { useCustomer } from "./CustomerProvider";
import { fa } from "@/lib/format";
import { REVIEW_TEXT_MAX, validateReview } from "@/lib/reviews";

const STAR_VALUES = [1, 2, 3, 4, 5];
const EMPTY_DRAFT = { rating: 0, text: "" };

function Stars({ value }) {
  return (
    <span className="stars" role="img" aria-label={`${fa(value)} از ۵`}>
      {"★".repeat(value)}
      {"☆".repeat(5 - value)}
    </span>
  );
}

function ReviewForm({ slug, customer, onAdded }) {
  const { notify } = useCart();
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");

  const change = (field, value) => {
    setDraft((s) => ({ ...s, [field]: value }));
    setErrors((s) => ({ ...s, [field]: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFail("");
    const found = validateReview(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      const res = await fetch(`/api/products/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer, ...draft }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.message || "ثبت نظر انجام نشد");
      onAdded(json.item);
      setDraft(EMPTY_DRAFT);
      notify("نظرت ثبت شد");
    } catch (err) {
      setFail(err.message || "مشکلی پیش آمد، دوباره تلاش کن");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <p className="muted">نظر به نام {customer.name}</p>
      <fieldset className={`fld${errors.rating ? " field-err" : ""}`}>
        <legend>امتیاز تو</legend>
        <div className="rate-input">
          {STAR_VALUES.map((star) => (
            <button
              key={star}
              type="button"
              className={star <= draft.rating ? "on" : ""}
              aria-pressed={star === draft.rating}
              aria-label={`${fa(star)} ستاره`}
              onClick={() => change("rating", star)}
            >
              ★
            </button>
          ))}
        </div>
        {errors.rating && (
          <p className="err" role="alert">
            {errors.rating}
          </p>
        )}
      </fieldset>
      <Field id="review-text" label="نظرت درباره‌ی این محصول" error={errors.text}>
        <TextArea
          id="review-text"
          rows={1}
          maxLength={REVIEW_TEXT_MAX}
          value={draft.text}
          onChange={(e) => change("text", e.target.value)}
        />
      </Field>
      {fail && (
        <p className="err" role="alert">
          {fail}
        </p>
      )}
      <button type="submit" className="btn" disabled={busy}>
        {busy ? "در حال ثبت…" : "ثبت نظر"}
      </button>
    </form>
  );
}

export default function Reviews({ slug }) {
  const { customer, ready, openAuth } = useCustomer();
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/products/${slug}/reviews`, { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => setReviews(json.items ?? []))
      .catch((err) => err.name !== "AbortError" && setReviews([]));
    return () => controller.abort();
  }, [slug]);

  return (
    <section className="section tight reviews" aria-labelledby="reviews-title">
      <div className="sec-head">
        <h2 id="reviews-title">نظرات کاربران{reviews?.length ? ` (${fa(reviews.length)})` : ""}</h2>
      </div>

      {ready &&
        (customer ? (
          <ReviewForm slug={slug} customer={customer} onAdded={(item) => setReviews((list) => [item, ...list])} />
        ) : (
          <div className="panel review-cta">
            <p>برای ثبت نظر ابتدا وارد شو یا ثبت‌نام کن.</p>
            <button type="button" className="btn sm" onClick={openAuth}>
              ورود یا ثبت‌نام
            </button>
          </div>
        ))}

      {reviews === null ? (
        <p className="muted">در حال بارگذاری…</p>
      ) : reviews.length === 0 ? (
        <p className="muted">هنوز نظری ثبت نشده. اولین نفر باش.</p>
      ) : (
        <ul className="review-list">
          {reviews.map((review) => (
            <li key={review.id}>
              <div className="review-head">
                <b>{review.name}</b>
                <Stars value={review.rating} />
                <small className="muted">{new Date(review.createdAt).toLocaleDateString("fa-IR")}</small>
              </div>
              <p>{review.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
