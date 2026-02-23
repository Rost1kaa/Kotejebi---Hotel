import type { Metadata } from "next";
import { Inter, Noto_Sans_Georgian } from "next/font/google";

import "./globals.css";

import { AppShell } from "@/components/layout/AppShell";
import { getServerAuthState } from "@/lib/auth/serverState";
import { getInitialLocale } from "@/lib/i18n/server";
import { LocaleProvider } from "@/lib/providers/LocaleProvider";

const georgianFont = Noto_Sans_Georgian({
  variable: "--font-ka",
  subsets: ["latin", "georgian"],
  weight: ["400", "500", "600", "700"]
});

const englishFont = Inter({
  variable: "--font-en",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "კოტეჯები",
  description: "კოტეჯების დაჯავშნა საქართველოში"
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialLocale, initialAuthState] = await Promise.all([
    getInitialLocale(),
    getServerAuthState()
  ]);

  return (
    <html
      lang={initialLocale}
      data-locale={initialLocale}
      suppressHydrationWarning
      className={`${georgianFont.variable} ${englishFont.variable}`}
    >
      <body className="min-h-screen antialiased">
        <LocaleProvider initialLocale={initialLocale}>
          <AppShell initialAuthState={initialAuthState}>{children}</AppShell>
        </LocaleProvider>
      </body>
    </html>
  );
}
