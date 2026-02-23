"use client";

import ReCAPTCHA from "react-google-recaptcha";
import { useMemo } from "react";

import { useLocale } from "@/lib/providers/LocaleProvider";

type CaptchaBlockProps = {
  onChange: (token: string | null) => void;
  error?: string | null;
};

export function CaptchaBlock({ onChange, error }: CaptchaBlockProps) {
  const { t } = useLocale();
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  const fallbackMessage = useMemo(
    () =>
      t("errors.server") +
      (process.env.NODE_ENV !== "production"
        ? " (Missing NEXT_PUBLIC_RECAPTCHA_SITE_KEY)"
        : ""),
    [t]
  );

  return (
    <div className="space-y-2">
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
        <p className="mb-2 text-sm font-semibold text-slate-800">{t("auth.captchaTitle")}</p>
        <p className="mb-3 text-xs text-slate-600">{t("auth.captchaHint")}</p>
        {siteKey ? (
          <ReCAPTCHA sitekey={siteKey} onChange={onChange} theme="light" />
        ) : (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            {fallbackMessage}
          </p>
        )}
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}
