import type { Locale } from "@/lib/i18n/types";

const messages = {
  ka: {
    captchaFailed: "reCAPTCHA ვერ დადასტურდა.",
    tooManyAttempts: "ცდები ძალიან ხშირად. სცადე მოგვიანებით.",
    invalidPayload: "შეყვანილი მონაცემები არასწორია.",
    invalidCredentials: "ელფოსტა ან პაროლი არასწორია.",
    genericServerError: "სერვერული შეცდომა. სცადე მოგვიანებით.",
    registrationFailed: "რეგისტრაცია ვერ შესრულდა.",
    emailAlreadyUsed: "ეს ელფოსტა უკვე გამოყენებულია."
  },
  en: {
    captchaFailed: "reCAPTCHA verification failed.",
    tooManyAttempts: "Too many attempts. Please try again later.",
    invalidPayload: "Invalid request payload.",
    invalidCredentials: "Invalid email or password.",
    genericServerError: "Server error. Please try again later.",
    registrationFailed: "Registration failed.",
    emailAlreadyUsed: "This email is already in use."
  }
} as const;

export type ServerMessageKey = keyof (typeof messages)["ka"];

export function getServerMessage(locale: Locale, key: ServerMessageKey) {
  return messages[locale][key];
}
