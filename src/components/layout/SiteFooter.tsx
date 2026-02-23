"use client";

import Link from "next/link";
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Music2,
  Phone,
  Youtube,
  type LucideIcon
} from "lucide-react";

import { useLocale } from "@/lib/providers/LocaleProvider";

type SocialIconProps = {
  href: string;
  icon: LucideIcon;
  label: string;
};

type FooterLinkProps = {
  href: string;
  label: string;
  className?: string;
};

const socialLinks = [
  { href: "https://facebook.com", icon: Facebook, label: "Facebook" },
  { href: "https://instagram.com", icon: Instagram, label: "Instagram" },
  { href: "https://tiktok.com", icon: Music2, label: "TikTok" },
  { href: "https://youtube.com", icon: Youtube, label: "YouTube" }
];

const currentYear = new Date().getFullYear();

function SocialIcon({ href, icon: Icon, label }: SocialIconProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm ring-1 ring-emerald-100 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
    >
      <Icon className="h-4 w-4" />
    </a>
  );
}

function FooterLink({ href, label, className = "" }: FooterLinkProps) {
  return (
    <Link
      href={href}
      className={`text-slate-600 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 ${className}`}
    >
      {label}
    </Link>
  );
}

export function SiteFooter() {
  const { t } = useLocale();

  return (
    <footer className="mt-12 border-t border-emerald-100 bg-emerald-50/40">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <section className="space-y-4">
            <p className="text-xl font-semibold text-slate-900">{t("common.siteName")}</p>
            <p className="max-w-sm text-sm leading-6 text-slate-600">{t("footer.about")}</p>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">{t("footer.follow")}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {socialLinks.map((social) => (
                  <SocialIcon
                    key={social.label}
                    href={social.href}
                    icon={social.icon}
                    label={social.label}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <p className="text-sm font-semibold text-slate-900">{t("footer.contact")}</p>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 flex-none text-emerald-500" aria-hidden="true" />
                <a
                  href="tel:+995599000000"
                  className="transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2"
                >
                  {t("footer.phone")}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 flex-none text-emerald-500" aria-hidden="true" />
                <a
                  href="mailto:info@kotejebi.ge"
                  className="transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2"
                >
                  {t("footer.email")}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 flex-none text-emerald-500" aria-hidden="true" />
                <span>{t("footer.location")}</span>
              </li>
            </ul>
          </section>

          <nav aria-label={t("footer.navigation")} className="space-y-4">
            <p className="text-sm font-semibold text-slate-900">{t("footer.navigation")}</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <FooterLink href="/cottages" label={t("common.cottages")} />
              </li>
              <li>
                <FooterLink href="/about" label={t("common.about")} />
              </li>
              <li>
                <FooterLink href="/contact" label={t("common.contact")} />
              </li>
            </ul>
          </nav>

          <section className="space-y-4">
            <p className="text-sm font-semibold text-slate-900">{t("footer.legal")}</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <FooterLink href="/privacy" label={t("footer.privacy")} />
              </li>
              <li>
                <FooterLink href="/terms" label={t("footer.terms")} />
              </li>
            </ul>

            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-100">
              <p className="text-sm font-semibold text-slate-900">{t("footer.ctaTitle")}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">{t("footer.ctaBody")}</p>
              <Link
                href="/register"
                className="mt-3 inline-flex items-center rounded-xl bg-[#86EFAC] px-4 py-2 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2"
              >
                {t("footer.ctaAction")}
              </Link>
            </div>
          </section>
        </div>

        <div className="mt-10 border-t border-emerald-100/90 pt-5">
          <div className="flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              (c) {currentYear} {t("common.siteName")} | {t("footer.rights")}
            </p>
            <nav aria-label={t("footer.bottomLinks")} className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <FooterLink href="/privacy" label={t("footer.privacy")} className="text-xs text-slate-500" />
              <FooterLink href="/terms" label={t("footer.terms")} className="text-xs text-slate-500" />
              <FooterLink href="/contact" label={t("common.contact")} className="text-xs text-slate-500" />
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
