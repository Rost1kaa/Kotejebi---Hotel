"use client";

import Image from "next/image";
import { Search } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { formatGel } from "@/lib/currency";
import { georgianCities, type MarketplaceListing } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

type CottagesCatalogProps = {
  listings: MarketplaceListing[];
  initialCity: string;
  initialQuery: string;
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

export function CottagesCatalog({ listings, initialCity, initialQuery }: CottagesCatalogProps) {
  const router = useRouter();
  const { locale } = useLocale();

  const [city, setCity] = useState(initialCity);
  const [query, setQuery] = useState(initialQuery);
  const [formError, setFormError] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Cottage marketplace",
        subtitle: "Select city first, then browse real listings from users.",
        cityLabel: "City",
        cityPlaceholder: "Select city",
        queryLabel: "Search",
        queryPlaceholder: "Title, description...",
        searchButton: "Search",
        cityRequired: "Please select a city first.",
        emptyNoCity: "Choose a city to start searching listings.",
        emptyByCity: "No listings found in this city yet.",
        call: "Call",
        results: "Results"
      };
    }

    return {
      title: "კოტეჯების მარკეტფლეისი",
      subtitle: "ჯერ აირჩიე ქალაქი, შემდეგ ნახე მომხმარებლების რეალური განცხადებები.",
      cityLabel: "ქალაქი",
      cityPlaceholder: "აირჩიე ქალაქი",
      queryLabel: "ძებნა",
      queryPlaceholder: "სათაური, აღწერა...",
      searchButton: "ძებნა",
      cityRequired: "ჯერ ქალაქი უნდა აირჩიო.",
      emptyNoCity: "ძებნის დასაწყებად აირჩიე ქალაქი.",
      emptyByCity: "ამ ქალაქში ჯერ განცხადებები არ არის.",
      call: "დარეკვა",
      results: "შედეგი"
    };
  }, [locale]);

  const filteredListings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return listings;
    }

    return listings.filter((item) => {
      const haystack = `${item.title} ${item.description}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [listings, query]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!city) {
      setFormError(text.cityRequired);
      return;
    }

    setFormError(null);

    const params = new URLSearchParams();
    params.set("city", city);

    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      params.set("q", trimmedQuery);
    }

    router.push(`/cottages?${params.toString()}`);
  }

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">{text.title}</h1>
        <p className="text-slate-600">{text.subtitle}</p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm"
      >
        <div className="grid gap-3 md:grid-cols-[220px_1fr_auto] md:items-end">
          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{text.cityLabel}</span>
            <select
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">{text.cityPlaceholder}</option>
              {georgianCities.map((cityOption) => (
                <option key={cityOption} value={cityOption}>
                  {cityOption}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{text.queryLabel}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={text.queryPlaceholder}
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
          >
            <Search className="h-4 w-4" />
            {text.searchButton}
          </button>
        </div>

        {formError ? (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {formError}
          </p>
        ) : null}
      </form>

      {!initialCity ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center text-slate-600">
          {text.emptyNoCity}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center text-slate-600">
          {text.emptyByCity}
        </div>
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {text.results}: {filteredListings.length}
          </p>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredListings.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-44 overflow-hidden">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${tierBadgeClass(item.tier)}`}
                  >
                    {tierLabel(item.tier)}
                  </span>
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-base font-bold text-slate-900">{formatGel(item.pricePerNight, locale)}</p>
                    <a
                      href={`tel:${item.phone}`}
                      className="rounded-xl border border-emerald-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50"
                    >
                      {text.call}
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
