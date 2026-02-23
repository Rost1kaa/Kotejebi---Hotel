"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { useLocale } from "@/lib/providers/LocaleProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const { locale } = useLocale();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [loadingSession, setLoadingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Set a new password",
        subtitle: "Choose a strong password for your account.",
        password: "New password",
        confirmPassword: "Confirm password",
        submit: "Update password",
        submitting: "Updating...",
        mismatch: "Passwords do not match.",
        minLength: "Password must be at least 8 characters.",
        invalidSession:
          "Recovery session not found. Open the password reset link from your email again.",
        success: "Password updated successfully. You can now sign in.",
        error: "Password update failed. Please try again.",
        backToLogin: "Back to login"
      };
    }

    return {
      title: "ახალი პაროლის დაყენება",
      subtitle: "აირჩიე ძლიერი პაროლი შენი ანგარიშისთვის.",
      password: "ახალი პაროლი",
      confirmPassword: "გაიმეორე პაროლი",
      submit: "პაროლის განახლება",
      submitting: "ახლდება...",
      mismatch: "პაროლები არ ემთხვევა.",
      minLength: "პაროლი უნდა იყოს მინიმუმ 8 სიმბოლო.",
      invalidSession:
        "აღდგენის სესია ვერ მოიძებნა. თავიდან გახსენი პაროლის აღდგენის წერილი ელფოსტიდან.",
      success: "პაროლი წარმატებით განახლდა. ახლა შეგიძლია შეხვიდე ანგარიშში.",
      error: "პაროლის განახლება ვერ მოხერხდა. სცადე თავიდან.",
      backToLogin: "შესვლაზე დაბრუნება"
    };
  }, [locale]);

  useEffect(() => {
    let isActive = true;

    async function loadRecoverySession() {
      try {
        const supabase = getSupabaseBrowserClient();
        const code = new URLSearchParams(window.location.search).get("code");

        if (code) {
          await supabase.auth.exchangeCodeForSession(code);
        }

        const {
          data: { session }
        } = await supabase.auth.getSession();

        if (!isActive) {
          return;
        }

        setHasRecoverySession(Boolean(session));
      } catch {
        if (!isActive) {
          return;
        }
        setHasRecoverySession(false);
      } finally {
        if (!isActive) {
          return;
        }
        setLoadingSession(false);
      }
    }

    void loadRecoverySession();

    return () => {
      isActive = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 8) {
      setError(text.minLength);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(text.mismatch);
      return;
    }

    setLoading(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        setError(text.error);
        return;
      }

      setSuccess(text.success);
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError(text.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">{text.title}</h1>
      <p className="mt-2 text-sm text-slate-600">{text.subtitle}</p>

      {loadingSession ? (
        <p className="mt-6 text-sm text-slate-600">{locale === "en" ? "Loading..." : "იტვირთება..."}</p>
      ) : !hasRecoverySession ? (
        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
          {text.invalidSession}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reset-password" className="text-sm font-medium text-slate-700">
              {text.password}
            </label>
            <input
              id="reset-password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reset-confirm" className="text-sm font-medium text-slate-700">
              {text.confirmPassword}
            </label>
            <input
              id="reset-confirm"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {success ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {success}
            </p>
          ) : null}

          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            {loading ? text.submitting : text.submit}
          </button>
        </form>
      )}

      <p className="mt-4 text-sm text-slate-600">
        <Link href="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
          {text.backToLogin}
        </Link>
      </p>
    </div>
  );
}
