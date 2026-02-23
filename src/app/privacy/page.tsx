"use client";

import { useLocale } from "@/lib/providers/LocaleProvider";

export default function PrivacyPage() {
  const { locale } = useLocale();

  return (
    <section className="mx-auto max-w-3xl space-y-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
      <h1 className="text-3xl font-bold text-slate-900">
        {locale === "ka" ? "კონფიდენციალურობის პოლიტიკა" : "Privacy Policy"}
      </h1>
      <p className="text-sm text-slate-600">
        {locale === "ka"
          ? "ეს არის საჩვენებელი პოლიტიკის გვერდი. რეალურ გამოყენებაში დაამატე შენი იურიდიული ტექსტი."
          : "This is a placeholder privacy page. Replace this with your legal text."}
      </p>
    </section>
  );
}
