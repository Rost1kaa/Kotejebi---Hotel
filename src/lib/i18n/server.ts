import { cookies } from "next/headers";

import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/types";

export async function getInitialLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const localeValue = cookieStore.get("locale")?.value;

  if (isLocale(localeValue)) {
    return localeValue;
  }

  return defaultLocale;
}
