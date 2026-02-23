"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

import { CaptchaBlock } from "@/components/auth/CaptchaBlock";
import { GoogleOAuthButton } from "@/components/auth/GoogleOAuthButton";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { useLocale } from "@/lib/providers/LocaleProvider";

type RegisterFormProps = {
  nextPath?: string;
};

export function RegisterForm({ nextPath = "/dashboard" }: RegisterFormProps) {
  const router = useRouter();
  const { locale, t } = useLocale();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaUnavailable, setCaptchaUnavailable] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loginHref = useMemo(() => {
    if (!nextPath || nextPath === "/dashboard") {
      return "/login";
    }

    return `/login?next=${encodeURIComponent(nextPath)}`;
  }, [nextPath]);

  const captchaUnavailableMessage = useMemo(
    () =>
      locale === "en"
        ? "Security verification is unavailable because the CAPTCHA script is blocked."
        : "უსაფრთხოების გადამოწმება ვერ ჩაიტვირთა, რადგან CAPTCHA სკრიპტი დაბლოკილია.",
    [locale]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError(t("auth.passwordMismatch"));
      return;
    }

    if (captchaUnavailable) {
      setError(captchaUnavailableMessage);
      return;
    }

    if (!captchaToken) {
      setError(t("auth.captchaMissing"));
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fullName,
          email,
          password,
          captchaToken,
          locale
        })
      });

      const payload = (await response.json()) as {
        error?: string;
        requiresEmailConfirmation?: boolean;
      };

      if (!response.ok) {
        setError(payload.error ?? t("auth.genericError"));
        return;
      }

      if (payload.requiresEmailConfirmation) {
        setSuccess(t("auth.checkEmail"));
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError(t("auth.genericError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{t("auth.registerTitle")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t("auth.registerSubtitle")}</p>
      </div>

      <div className="space-y-4">
        <GoogleOAuthButton nextPath={nextPath} />

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-emerald-100" />
          <span className="text-xs text-slate-400">or</span>
          <span className="h-px flex-1 bg-emerald-100" />
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label htmlFor="fullName" className="text-sm font-medium text-slate-700">
              {t("auth.fullName")}
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              autoComplete="name"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-slate-700">
              {t("auth.email")}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              {t("auth.password")}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="new-password"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <PasswordStrength password={password} />

          <div className="space-y-1.5">
            <label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">
              {t("auth.confirmPassword")}
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              autoComplete="new-password"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <CaptchaBlock
            onChange={setCaptchaToken}
            onUnavailableChange={setCaptchaUnavailable}
          />

          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          {success ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {success}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading || captchaUnavailable}
            className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            {loading ? t("common.loading") : t("auth.submitRegister")}
          </button>
        </form>

        <p className="text-sm text-slate-600">
          {t("auth.haveAccount")}{" "}
          <Link href={loginHref} className="font-semibold text-emerald-600 hover:text-emerald-700">
            {t("common.login")}
          </Link>
        </p>
      </div>
    </div>
  );
}
