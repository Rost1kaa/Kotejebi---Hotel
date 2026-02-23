export const locales = ["ka", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ka";

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.includes((value ?? "") as Locale);
}
