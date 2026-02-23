"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";

import { useLocale } from "@/lib/providers/LocaleProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const { locale } = useLocale();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Forgot password",
        subtitle: "Enter your email and we will send you a recovery link.",
        email: "Email",
        submit: "Send recovery link",
        sending: "Sending...",
        success: "Recovery email sent. Please check your inbox.",
        error: "Unable to send recovery email. Please try again.",
        backToLogin: "Back to login"
      };
    }

    return {
      title: "პაროლის აღდგენა",
      subtitle: "შეიყვანე ელფოსტა და გამოგიგზავნით პაროლის აღდგენის ბმულს.",
      email: "ელფოსტა",
      submit: "აღდგენის ბმულის გაგზავნა",
      sending: "იგზავნება...",
      success: "აღდგენის წერილი გამოგზავნილია. შეამოწმე ელფოსტა.",
      error: "აღდგენის წერილის გაგზავნა ვერ მოხერხდა. სცადე თავიდან.",
      backToLogin: "შესვლაზე დაბრუნება"
    };
  }, [locale]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);

    try {
      const supabase = getSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo
      });

      if (resetError) {
        setError(text.error);
        return;
      }

      setSuccess(text.success);
      setEmail("");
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

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="forgot-email" className="text-sm font-medium text-slate-700">
            {text.email}
          </label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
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
          {loading ? text.sending : text.submit}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        <Link href="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
          {text.backToLogin}
        </Link>
      </p>
    </div>
  );
}
