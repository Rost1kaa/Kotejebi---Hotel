"use client";

import ReCAPTCHA from "react-google-recaptcha";
import { useEffect, useMemo, useState } from "react";

import { useLocale } from "@/lib/providers/LocaleProvider";

type CaptchaBlockProps = {
  onChange: (token: string | null) => void;
  error?: string | null;
  onUnavailableChange?: (unavailable: boolean) => void;
};

type WindowWithCaptcha = Window & {
  grecaptcha?: unknown;
};

export function CaptchaBlock({
  onChange,
  error,
  onUnavailableChange
}: CaptchaBlockProps) {
  const { locale, t } = useLocale();
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const [scriptBlocked, setScriptBlocked] = useState(false);
  const isUnavailable = !siteKey || scriptBlocked;

  const fallbackMessage = useMemo(
    () =>
      t("errors.server") +
      (process.env.NODE_ENV !== "production"
        ? " (Missing NEXT_PUBLIC_RECAPTCHA_SITE_KEY)"
        : ""),
    [t]
  );

  const blockedMessage = useMemo(
    () =>
      locale === "en"
        ? "reCAPTCHA script appears blocked by your browser extension. Disable the blocker and refresh the page."
        : "reCAPTCHA სკრიპტი სავარაუდოდ დაბლოკილია ბრაუზერის გაფართოებით. გამორთე ბლოკერი და გადაატვირთე გვერდი.",
    [locale]
  );

  useEffect(() => {
    if (!siteKey) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const hasCaptcha = Boolean((window as WindowWithCaptcha).grecaptcha);

      if (!hasCaptcha) {
        setScriptBlocked(true);
        onChange(null);
      }
    }, 4500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [onChange, onUnavailableChange, siteKey]);

  useEffect(() => {
    onUnavailableChange?.(isUnavailable);
  }, [isUnavailable, onUnavailableChange]);

  function markUnavailable() {
    setScriptBlocked(true);
    onChange(null);
  }

  function markAvailable() {
    setScriptBlocked(false);
  }

  return (
    <div className="space-y-2">
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
        <p className="mb-2 text-sm font-semibold text-slate-800">{t("auth.captchaTitle")}</p>
        <p className="mb-3 text-xs text-slate-600">{t("auth.captchaHint")}</p>
        {siteKey ? (
          <ReCAPTCHA
            sitekey={siteKey}
            onChange={(token) => {
              onChange(token);
              if (token) {
                markAvailable();
              }
            }}
            onExpired={() => onChange(null)}
            onErrored={markUnavailable}
            asyncScriptOnLoad={markAvailable}
            theme="light"
          />
        ) : (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            {fallbackMessage}
          </p>
        )}

        {siteKey && isUnavailable ? (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            {blockedMessage}
          </p>
        ) : null}
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}
