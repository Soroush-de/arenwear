import { fa } from "./format";

export const REVIEW_TEXT_MIN = 5;
export const REVIEW_TEXT_MAX = 1000;

export function validateReview({ rating, text = "" }) {
  const errors = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "امتیاز را انتخاب کن";
  const length = text.trim().length;
  if (length < REVIEW_TEXT_MIN || length > REVIEW_TEXT_MAX)
    errors.text = `متن نظر باید بین ${fa(REVIEW_TEXT_MIN)} تا ${fa(REVIEW_TEXT_MAX)} حرف باشد`;
  return errors;
}
