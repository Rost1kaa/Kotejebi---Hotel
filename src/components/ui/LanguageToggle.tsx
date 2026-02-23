"use client";

import { useLocale } from "@/lib/providers/LocaleProvider";
import type { Locale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

const localeOptions: { value: Locale; shortLabel: string }[] = [
  { value: "ka", shortLabel: "GE" },
  { value: "en", shortLabel: "EN" }
];

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white p-1",
        className
      )}
      role="group"
      aria-label={t("common.language")}
    >
      {localeOptions.map((option) => {
        const active = locale === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition",
              active
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-slate-600 hover:bg-emerald-50"
            )}
            aria-pressed={active}
          >
            {option.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
