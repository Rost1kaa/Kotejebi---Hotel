"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Leaf, ShieldCheck } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

import { formatGel } from "@/lib/currency";
import { georgianCities, type MarketplaceListing } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

type HomePageViewProps = {
  featuredListings: MarketplaceListing[];
};

function tierBadgeClass(tier: MarketplaceListing["tier"]) {
  if (tier === "premium") {
    return "bg-amber-100 text-amber-700";
  }
  if (tier === "vip_plus") {
    return "bg-violet-100 text-violet-700";
  }
  if (tier === "vip") {
    return "bg-sky-100 text-sky-700";
  }
  return "bg-slate-100 text-slate-700";
}

function tierLabel(tier: MarketplaceListing["tier"]) {
  if (tier === "vip_plus") {
    return "VIP+";
  }
  if (tier === "premium") {
    return "Premium";
  }
  if (tier === "vip") {
    return "VIP";
  }
  return "Normal";
}

export function HomePageView({ featuredListings }: HomePageViewProps) {
  const router = useRouter();
  const { locale } = useLocale();

  const [selectedCity, setSelectedCity] = useState("");

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        heroTitle: "Marketplace for cottage rentals in Georgia",
        heroBody:
          "Hosts can publish their own cottages, and guests can discover real city-based listings.",
        heroPrimary: "Browse listings",
        heroSecondary: "Add your listing",
        cityLabel: "Select city",
        cityPlaceholder: "Choose city",
        citySearch: "Find",
        cityRequired: "Choose city first",
        benefitsTitle: "Why Kotejebi",
        benefitOneTitle: "Secure checkout",
        benefitOneBody: "Stripe-powered payments for VIP upgrades and paid tags.",
        benefitTwoTitle: "Real user listings",
        benefitTwoBody: "All listings are posted by users and stored in Supabase.",
        benefitThreeTitle: "Priority ranking",
        benefitThreeBody: "Premium, VIP+, and VIP tags place listings on top of city results.",
        featuredTitle: "Latest listings",
        featuredEmpty: "No listings yet",
        finalCtaTitle: "Have a cottage to rent?",
        finalCtaBody: "Create an account and publish your first listing today.",
        finalCtaButton: "Create listing",
        call: "Call"
      };
    }

    return {
      heroTitle: "კოტეჯების გაქირავების მარკეტფლეისი საქართველოში",
      heroBody:
        "მომხმარებლები თავად ამატებენ კოტეჯებს, სტუმრები კი ქალაქის მიხედვით პოულობენ რეალურ განცხადებებს.",
      heroPrimary: "განცხადებების ნახვა",
      heroSecondary: "ჩემი ლისტინგის დამატება",
      cityLabel: "აირჩიე ქალაქი",
      cityPlaceholder: "ქალაქის არჩევა",
      citySearch: "ძიება",
      cityRequired: "ჯერ ქალაქი აირჩიე",
      benefitsTitle: "რატომ კოტეჯები",
      benefitOneTitle: "უსაფრთხო გადახდა",
      benefitOneBody: "VIP განახლება და ტეგები გადახდილია Stripe-ით.",
      benefitTwoTitle: "რეალური მომხმარებლის ლისტინგები",
      benefitTwoBody: "ყველა განცხადება ინახება Supabase-ში და მოდის პირდაპირ ბაზიდან.",
      benefitThreeTitle: "პრიორიტეტული გამოჩენა",
      benefitThreeBody: "Premium, VIP+ და VIP ტეგები შედეგებში ყოველთვის ზედა ნაწილში ჩანს.",
      featuredTitle: "ბოლო დამატებული ლისტინგები",
      featuredEmpty: "ჯერ არაფერი დამატებულა",
      finalCtaTitle: "გაქვს გასაქირავებელი კოტეჯი?",
      finalCtaBody: "შექმენი ანგარიში და დაამატე პირველი ლისტინგი დღესვე.",
      finalCtaButton: "ლისტინგის დამატება",
      call: "დარეკვა"
    };
  }, [locale]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedCity) {
      return;
    }

    router.push(`/cottages?city=${encodeURIComponent(selectedCity)}`);
  }

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white px-6 py-12 shadow-sm sm:px-10 lg:py-16">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/55 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-emerald-100/70 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="space-y-5">
            <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
              {text.heroTitle}
            </h1>
            <p className="max-w-2xl text-lg text-slate-600">{text.heroBody}</p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/cottages"
                className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
              >
                {text.heroPrimary}
              </Link>
              <Link
                href="/dashboard/listings/new"
                className="rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50"
              >
                {text.heroSecondary}
              </Link>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm"
          >
            <label htmlFor="home-city" className="mb-2 block text-sm font-semibold text-slate-800">
              {text.cityLabel}
            </label>
            <div className="flex gap-2">
              <select
                id="home-city"
                value={selectedCity}
                onChange={(event) => setSelectedCity(event.target.value)}
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="">{text.cityPlaceholder}</option>
                {georgianCities.map((cityOption) => (
                  <option key={cityOption} value={cityOption}>
                    {cityOption}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!selectedCity}
                className="rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {text.citySearch}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">{text.benefitsTitle}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <ShieldCheck className="mb-3 h-6 w-6 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-900">{text.benefitOneTitle}</h3>
            <p className="mt-2 text-sm text-slate-600">{text.benefitOneBody}</p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <Leaf className="mb-3 h-6 w-6 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-900">{text.benefitTwoTitle}</h3>
            <p className="mt-2 text-sm text-slate-600">{text.benefitTwoBody}</p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <Compass className="mb-3 h-6 w-6 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-900">{text.benefitThreeTitle}</h3>
            <p className="mt-2 text-sm text-slate-600">{text.benefitThreeBody}</p>
          </article>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">{text.featuredTitle}</h2>
          <Link href="/cottages" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            {locale === "en" ? "View all" : "ყველას ნახვა"}
          </Link>
        </div>

        {featuredListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-slate-600">
            {text.featuredEmpty}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {featuredListings.map((listing) => (
              <article
                key={listing.id}
                className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm"
              >
                <div className="relative h-44">
                  <Image
                    src={listing.imageUrl}
                    alt={listing.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${tierBadgeClass(listing.tier)}`}
                  >
                    {tierLabel(listing.tier)}
                  </span>
                </div>
                <div className="space-y-2 p-4">
                  <h3 className="text-lg font-semibold text-slate-900">{listing.title}</h3>
                  <p className="line-clamp-2 text-sm text-slate-600">{listing.description}</p>
                  <p className="text-xs font-medium text-emerald-700">{listing.city}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-base font-bold text-slate-900">
                      {formatGel(listing.pricePerNight, locale)}
                    </p>
                    <a
                      href={`tel:${listing.phone}`}
                      className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50"
                    >
                      {text.call}
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm sm:p-9">
        <h2 className="text-2xl font-bold text-slate-900">{text.finalCtaTitle}</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{text.finalCtaBody}</p>
        <Link
          href="/dashboard/listings/new"
          className="mt-5 inline-flex rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
        >
          {text.finalCtaButton}
        </Link>
      </section>
    </div>
  );
}
