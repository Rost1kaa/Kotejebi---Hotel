"use client";

import { useLocale } from "@/lib/providers/LocaleProvider";

export default function TermsPage() {
  const { locale } = useLocale();

  return (
    <section className="mx-auto max-w-3xl space-y-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
      <h1 className="text-3xl font-bold text-slate-900">
        {locale === "ka" ? "წესები და პირობები" : "Terms and Conditions"}
      </h1>
      <p className="text-sm text-slate-600">
        {locale === "ka"
          ? "ეს არის საჩვენებელი წესების გვერდი. რეალურ გამოყენებაში დაამატე სრული იურიდიული დოკუმენტი."
          : "This is a placeholder terms page. Replace this with your full legal terms."}
      </p>
    </section>
  );
}
