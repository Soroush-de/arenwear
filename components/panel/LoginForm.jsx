"use client";

import { useActionState, useState } from "react";
import { Button } from "@heroui/react";
import { Eye, EyeOff, ShieldCheck, TriangleAlert } from "lucide-react";
import LogoShape from "@/components/LogoShape";
import { signInAction } from "@/app/(panel)/panel/login/actions";

const INITIAL_STATE = { error: "", username: "" };

function PasswordField() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <label className="pn-form-field">
      <span className="pn-form-label">رمز عبور</span>
      <span className="pn-input-wrap">
        <button
          type="button"
          className="pn-input-action"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? "پنهان‌کردن رمز" : "نمایش رمز"}
        >
          {isVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
        <input
          className="pn-input"
          name="password"
          type={isVisible ? "text" : "password"}
          autoComplete="current-password"
          // dir="ltr"
          required
        />
      </span>
    </label>
  );
}

export default function LoginForm({ developmentHint }) {
  const [state, formAction, isPending] = useActionState(signInAction, INITIAL_STATE);

  return (
    <div className="pn-login">
      <aside className="pn-login-art" aria-hidden="true">
        <div className="pn-login-stripes" />
        <LogoShape className="pn-login-logo" />
        <p className="pn-login-slogan">MOVE &amp; OUTRUN</p>
      </aside>

      <section className="pn-login-panel">
        <form action={formAction} className="pn-login-card">
          <span className="pn-login-badge">
            <ShieldCheck size={16} aria-hidden="true" />
            ورود مخصوص کارکنان
          </span>
          <h1 className="pn-login-title">به پنل آرن خوش آمدی</h1>
          <p className="pn-login-lead">برای دیدن و پیگیری سفارش‌ها وارد حساب خودت شو.</p>

          <label className="pn-form-field">
            <span className="pn-form-label">نام کاربری</span>
            <input
              className="pn-input"
              name="username"
              autoComplete="username"
              defaultValue={state.username}
              // dir="ltr"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </label>

          <PasswordField />

          {state.error && (
            <p className="pn-form-error" role="alert">
              <TriangleAlert size={16} aria-hidden="true" />
              {state.error}
            </p>
          )}

          <Button type="submit" variant="primary" className="pn-submit" isDisabled={isPending}>
            {isPending ? "در حال ورود…" : "ورود به پنل"}
          </Button>

          {developmentHint && (
            <p className="pn-login-hint" dir="ltr">
              dev: {developmentHint.username} / {developmentHint.password}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
