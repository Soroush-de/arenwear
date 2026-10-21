import { cloneElement, isValidElement } from "react";

// برچسب + کنترل + پیام خطا. خطا به خود کنترل وصل است (aria-invalid و aria-describedby)
// تا صفحه‌خوان هنگام رسیدن به فیلد، متن خطا را هم بخواند.
export default function Field({ id, label, children, error }) {
  const errorId = `${id}-error`;
  const control =
    error && isValidElement(children)
      ? cloneElement(children, {
          "aria-invalid": true,
          "aria-describedby": [children.props["aria-describedby"], errorId].filter(Boolean).join(" "),
        })
      : children;

  return (
    <div className={`fld${error ? " field-err" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {control}
      {error ? (
        <p id={errorId} className="err" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
