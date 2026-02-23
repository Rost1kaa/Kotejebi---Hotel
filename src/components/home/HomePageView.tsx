"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Leaf, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";

import type { Cottage } from "@/lib/cottagesDb";
import { formatGel } from "@/lib/currency";
import { useLocale } from "@/lib/providers/LocaleProvider";

type HomePageViewProps = {
  featuredCottages: Cottage[];
};

export function HomePageView({ featuredCottages }: HomePageViewProps) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const [search, setSearch] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();

    if (query.length === 0) {
      router.push("/cottages");
      return;
    }

    router.push(`/cottages?search=${encodeURIComponent(query)}`);
  }

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white px-6 py-12 shadow-sm sm:px-10 lg:py-16">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/55 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-emerald-100/70 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="space-y-5">
            <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
              {t("home.heroTitle")}
            </h1>
            <p className="max-w-2xl text-lg text-slate-600">{t("home.heroBody")}</p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/cottages"
                className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
              >
                {t("home.heroPrimary")}
              </Link>
              <Link
                href="/register"
                className="rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50"
              >
                {t("home.heroSecondary")}
              </Link>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm"
          >
            <label htmlFor="home-search" className="mb-2 block text-sm font-semibold text-slate-800">
              {t("home.searchLabel")}
            </label>
            <div className="flex gap-2">
              <input
                id="home-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("home.searchPlaceholder")}
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
              >
                {t("home.searchButton")}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">{t("home.benefitsTitle")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <ShieldCheck className="mb-3 h-6 w-6 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-900">{t("home.benefitOneTitle")}</h3>
            <p className="mt-2 text-sm text-slate-600">{t("home.benefitOneBody")}</p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <Leaf className="mb-3 h-6 w-6 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-900">{t("home.benefitTwoTitle")}</h3>
            <p className="mt-2 text-sm text-slate-600">{t("home.benefitTwoBody")}</p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <Compass className="mb-3 h-6 w-6 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-900">{t("home.benefitThreeTitle")}</h3>
            <p className="mt-2 text-sm text-slate-600">{t("home.benefitThreeBody")}</p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">{t("home.featuredTitle")}</h2>
          <Link href="/cottages" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            {t("common.viewAll")}
          </Link>
        </div>

        {featuredCottages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-slate-600">
            {t("home.featuredEmpty")}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {featuredCottages.map((cottage) => {
              const title = locale === "ka" ? cottage.titleKa : cottage.titleEn ?? cottage.titleKa;
              const description =
                locale === "ka"
                  ? cottage.descriptionKa
                  : cottage.descriptionEn ?? cottage.descriptionKa;
              const location =
                locale === "ka" ? cottage.locationKa : cottage.locationEn ?? cottage.locationKa;

              return (
                <article
                  key={cottage.id}
                  className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm"
                >
                  <div className="relative h-44">
                    <Image
                      src={cottage.imageUrl}
                      alt={title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-4">
                    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                    <p className="line-clamp-2 text-sm text-slate-600">{description}</p>
                    <p className="text-xs font-medium text-emerald-700">{location}</p>
                    <p className="text-base font-bold text-slate-900">
                      {formatGel(cottage.priceGel, locale)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm sm:p-9">
        <h2 className="text-2xl font-bold text-slate-900">{t("home.finalCtaTitle")}</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{t("home.finalCtaBody")}</p>
        <Link
          href="/register"
          className="mt-5 inline-flex rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
        >
          {t("home.finalCtaButton")}
        </Link>
      </section>
    </div>
  );
}
