"use client";

import Link from "next/link";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

import { useLocale } from "@/lib/providers/LocaleProvider";

export default function AboutPage() {
  const { t } = useLocale();

  return (
    <section className="mx-auto w-full max-w-5xl space-y-8">
      <header className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          {t("about.title")}
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
          {t("about.headline")}
        </h1>
        <p className="mt-4 max-w-3xl text-slate-600">{t("about.intro")}</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <CheckCircle2 className="mb-3 h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-semibold text-slate-900">{t("about.valueOneTitle")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("about.valueOneBody")}</p>
        </article>
        <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <Sparkles className="mb-3 h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-semibold text-slate-900">{t("about.valueTwoTitle")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("about.valueTwoBody")}</p>
        </article>
        <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <ShieldCheck className="mb-3 h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-semibold text-slate-900">{t("about.valueThreeTitle")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("about.valueThreeBody")}</p>
        </article>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">{t("about.storyTitle")}</h2>
          <p className="mt-3 text-sm text-slate-600">{t("about.storyBody")}</p>
        </article>
        <article className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">{t("about.whyTitle")}</h2>
          <p className="mt-3 text-sm text-slate-600">{t("about.whyBody")}</p>
        </article>
      </div>

      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-semibold text-slate-900">{t("about.valuesTitle")}</h2>
        <Link
          href="/cottages"
          className="mt-4 inline-flex rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
        >
          {t("about.cta")}
        </Link>
      </div>
    </section>
  );
}
