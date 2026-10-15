"use client";

import { useEffect, useRef, useState } from "react";
import Field from "./Field";
import { useCart } from "./CartProvider";
import { useCustomer } from "./CustomerProvider";
import { validateCustomer } from "@/lib/customer";

function AuthDialog() {
  const { signIn, closeAuth } = useCustomer();
  const { notify } = useCart();
  const [values, setValues] = useState({ name: "", mobile: "" });
  const [errors, setErrors] = useState({});
  const nameInput = useRef(null);

  useEffect(() => {
    nameInput.current?.focus();
    const onKey = (e) => e.key === "Escape" && closeAuth();
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("lock");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lock");
    };
  }, [closeAuth]);

  const change = (field) => (e) => {
    setValues((s) => ({ ...s, [field]: e.target.value }));
    setErrors((s) => ({ ...s, [field]: "" }));
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateCustomer(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const customer = signIn(values);
    notify(`خوش اومدی ${customer.name}`);
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={closeAuth}>
      <form className="modal-in" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate>
        <div className="sheet-head">
          <h2 id="auth-title">ورود یا ثبت‌نام</h2>
          <button type="button" className="icon-btn" onClick={closeAuth} aria-label="بستن">
            ×
          </button>
        </div>
        <p className="muted">برای ثبت نظر و دیدن سفارش‌هایت، نام و شماره‌ی موبایلت را وارد کن.</p>
        <Field id="auth-name" label="نام و نام خانوادگی" error={errors.name}>
          <input id="auth-name" ref={nameInput} autoComplete="name" value={values.name} onChange={change("name")} />
        </Field>
        <Field id="auth-mobile" label="شماره‌ی موبایل" error={errors.mobile}>
          <input
            id="auth-mobile"
            inputMode="numeric"
            autoComplete="tel"
            dir="ltr"
            placeholder="09123456789"
            value={values.mobile}
            onChange={change("mobile")}
          />
        </Field>
        <button type="submit" className="btn block">
          ورود
        </button>
      </form>
    </div>
  );
}

export default function AuthModal() {
  const { authOpen } = useCustomer();
  return authOpen ? <AuthDialog /> : null;
}
