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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "კოტეჯები",
  description: "კოტეჯების დაჯავშნა და გაქირავება საქართველოში",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "კოტეჯები",
    locale: "ka_GE",
    title: "კოტეჯები",
    description: "კოტეჯების დაჯავშნა და გაქირავება საქართველოში",
    images: [
      {
        url: "/og-image.png",
        width: 717,
        height: 816,
        alt: "კოტეჯები"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "კოტეჯები",
    description: "კოტეჯების დაჯავშნა და გაქირავება საქართველოში",
    images: ["/og-image.png"]
  },
  icons: {
    icon: [{ url: "/favicon.ico" }],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/favicon.ico" }]
  }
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
