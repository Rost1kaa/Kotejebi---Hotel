import type { Locale } from "@/lib/i18n/types";

function formatInteger(value: number) {
  const absolute = Math.abs(Math.round(value));
  const digits = String(absolute);
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (value < 0) {
    return `-${grouped}`;
  }

  return grouped;
}

export function formatGel(value: number, locale: Locale) {
  const amount = Number.isFinite(value) ? value : 0;
  const formattedNumber = formatInteger(amount);

  if (locale === "ka") {
    return `${formattedNumber} ₾`;
  }

  return `GEL ${formattedNumber}`;
}
