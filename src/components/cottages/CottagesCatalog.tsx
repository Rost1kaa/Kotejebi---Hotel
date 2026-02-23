"use client";

import Image from "next/image";
import { Filter, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

import { useCartStore } from "@/lib/cartStore";
import type { Cottage } from "@/lib/cottagesDb";
import { formatGel } from "@/lib/currency";
import { useLocale } from "@/lib/providers/LocaleProvider";
import { cn } from "@/lib/utils";

type SortOption = "popular" | "new" | "price";

type CottagesCatalogProps = {
  cottages: Cottage[];
  initialSearch?: string;
};

const categoryTranslationKeyByValue: Record<string, string> = {
  family: "cottages.categoryFamily",
  romantic: "cottages.categoryRomantic",
  luxury: "cottages.categoryLuxury",
  mountain: "cottages.categoryMountain"
};

const knownAllergenTranslationKeyByValue: Record<string, string> = {
  none: "cottages.noAllergens",
  petfriendly: "cottages.petFriendly",
  breakfast: "cottages.breakfast"
};

export function CottagesCatalog({ cottages, initialSearch = "" }: CottagesCatalogProps) {
  const { locale, t } = useLocale();
  const addItem = useCartStore((state) => state.addItem);

  const categories = useMemo(() => {
    const set = new Set<string>();
    cottages.forEach((item) => {
      if (item.category.trim().length > 0) {
        set.add(item.category.trim().toLowerCase());
      }
    });
    return Array.from(set);
  }, [cottages]);

  const allergenOptions = useMemo(() => {
    const set = new Set<string>();
    cottages.forEach((item) => {
      item.allergens.forEach((allergen) => {
        if (allergen.trim().length > 0) {
          set.add(allergen.trim().toLowerCase());
        }
      });
    });

    return Array.from(set);
  }, [cottages]);

  const maxCatalogPrice = useMemo(() => {
    if (cottages.length === 0) {
      return 0;
    }

    return Math.max(...cottages.map((item) => item.priceGel));
  }, [cottages]);

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState(maxCatalogPrice || 500);
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("popular");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const lowerSearch = search.toLowerCase().trim();

    const next = cottages.filter((item) => {
      const title = locale === "ka" ? item.titleKa : item.titleEn ?? item.titleKa;
      const description =
        locale === "ka" ? item.descriptionKa : item.descriptionEn ?? item.descriptionKa;
      const location = locale === "ka" ? item.locationKa : item.locationEn ?? item.locationKa;

      const matchesSearch =
        lowerSearch.length === 0 ||
        title.toLowerCase().includes(lowerSearch) ||
        description.toLowerCase().includes(lowerSearch) ||
        location.toLowerCase().includes(lowerSearch);

      const itemCategory = item.category.toLowerCase();
      const matchesCategory = category === "all" || itemCategory === category;
      const matchesPrice = item.priceGel <= maxPrice;
      const normalizedAllergens = item.allergens.map((allergen) => allergen.toLowerCase());
      const matchesAllergens = selectedAllergens.every((option) =>
        normalizedAllergens.includes(option)
      );

      return matchesSearch && matchesCategory && matchesPrice && matchesAllergens;
    });

    return next.sort((a, b) => {
      if (sort === "popular") {
        if (Number(b.isFeatured) !== Number(a.isFeatured)) {
          return Number(b.isFeatured) - Number(a.isFeatured);
        }

        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      if (sort === "new") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      return a.priceGel - b.priceGel;
    });
  }, [category, cottages, locale, maxPrice, search, selectedAllergens, sort]);

  function toggleAllergen(value: string) {
    setSelectedAllergens((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  }

  function addToCart(item: Cottage) {
    const title = locale === "ka" ? item.titleKa : item.titleEn ?? item.titleKa;

    addItem({
      id: item.id,
      name: title,
      image: item.imageUrl,
      priceGel: item.priceGel
    });
  }

  function getCategoryLabel(value: string) {
    const key = categoryTranslationKeyByValue[value];
    if (key) {
      return t(key);
    }

    return value;
  }

  function getAllergenLabel(value: string) {
    const key = knownAllergenTranslationKeyByValue[value];
    if (key) {
      return t(key);
    }

    return value;
  }

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">{t("cottages.title")}</h1>
        <p className="text-slate-600">{t("cottages.description")}</p>
      </header>

      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
        >
          <Filter className="h-4 w-4" />
          {t("common.filters")}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside
          className={cn(
            "rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm lg:sticky lg:top-24 lg:block lg:h-fit",
            mobileFiltersOpen ? "block" : "hidden",
            "lg:!block"
          )}
        >
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900">{t("common.filters")}</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="search"
                className="text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                {t("common.search")}
              </label>
              <input
                id="search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("cottages.searchPlaceholder")}
                className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {t("cottages.category")}
              </p>
              <div className="grid gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  className={cn(
                    "rounded-lg px-3 py-2 text-left text-sm transition",
                    category === "all"
                      ? "bg-emerald-100 text-emerald-800"
                      : "text-slate-600 hover:bg-emerald-50"
                  )}
                >
                  {t("cottages.categoryAll")}
                </button>
                {categories.map((categoryValue) => (
                  <button
                    key={categoryValue}
                    type="button"
                    onClick={() => setCategory(categoryValue)}
                    className={cn(
                      "rounded-lg px-3 py-2 text-left text-sm transition",
                      category === categoryValue
                        ? "bg-emerald-100 text-emerald-800"
                        : "text-slate-600 hover:bg-emerald-50"
                    )}
                  >
                    {getCategoryLabel(categoryValue)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {t("cottages.priceRange")}
              </p>
              <input
                type="range"
                min={0}
                max={Math.max(maxCatalogPrice, 100)}
                step={10}
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="w-full accent-emerald-500"
              />
              <p className="text-sm font-medium text-slate-700">{formatGel(maxPrice, locale)}</p>
            </div>

            {allergenOptions.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("cottages.allergens")}
                </p>
                <div className="space-y-1.5">
                  {allergenOptions.map((allergen) => (
                    <label
                      key={allergen}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-emerald-50"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAllergens.includes(allergen)}
                        onChange={() => toggleAllergen(allergen)}
                        className="h-4 w-4 rounded border-emerald-300 accent-emerald-500"
                      />
                      <span>{getAllergenLabel(allergen)}</span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <label
                htmlFor="sort"
                className="text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                {t("cottages.sort")}
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="popular">{t("cottages.sortPopular")}</option>
                <option value="new">{t("cottages.sortNew")}</option>
                <option value="price">{t("cottages.sortPrice")}</option>
              </select>
            </div>
          </div>
        </aside>

        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            {t("cottages.results")}: {filteredItems.length}
          </p>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center text-slate-600">
              {t("cottages.empty")}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => {
                const title = locale === "ka" ? item.titleKa : item.titleEn ?? item.titleKa;
                const description =
                  locale === "ka"
                    ? item.descriptionKa
                    : item.descriptionEn ?? item.descriptionKa;

                return (
                  <article
                    key={item.id}
                    className="group overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <Image
                        src={item.imageUrl}
                        alt={title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="space-y-3 p-4">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{description}</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {item.amenities.slice(0, 3).map((amenity) => (
                          <span
                            key={`${item.id}-${amenity}`}
                            className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-base font-bold text-slate-900">
                          {formatGel(item.priceGel, locale)}
                        </p>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="rounded-xl bg-emerald-400 px-3 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
                        >
                          {t("common.addToCart")}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
