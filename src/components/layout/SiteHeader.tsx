"use client";

import Image from "next/image";
import Link from "next/link";
import { LogIn, LogOut, Menu, Shield, User, UserPlus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { CartButton } from "@/components/cart/CartButton";
import { MobileMenuDrawer } from "@/components/layout/MobileMenuDrawer";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import type { AuthState } from "@/lib/auth/serverState";
import { useLocale } from "@/lib/providers/LocaleProvider";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  initialAuthState: AuthState;
};

type NavAction = {
  href: string;
  label: string;
  icon: typeof User;
  isLogout?: boolean;
};

type AuthDebugPayload = {
  isAuthenticated: boolean;
  user: {
    id: string;
    email: string | null;
  } | null;
  isAdmin?: boolean;
};

const anonymousAuthState: AuthState = {
  isLoggedIn: false,
  isAdmin: false,
  userId: null,
  email: null,
  fullName: null
};

export function SiteHeader({ initialAuthState }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLocale();
  const [authState, setAuthState] = useState<AuthState>(initialAuthState);

  const [mobileMenuRequestedOpen, setMobileMenuRequestedOpen] = useState(false);
  const routeToken = `${pathname}?${searchParams.toString()}`;
  const [mobileMenuOpenedAtRouteToken, setMobileMenuOpenedAtRouteToken] = useState(routeToken);
  const isMobileMenuOpen =
    mobileMenuRequestedOpen && mobileMenuOpenedAtRouteToken === routeToken;

  useEffect(() => {
    setAuthState(initialAuthState);
  }, [initialAuthState]);

  useEffect(() => {
    let cancelled = false;

    async function syncAuthState() {
      try {
        const response = await fetch("/api/auth/debug", {
          method: "GET",
          credentials: "include",
          cache: "no-store"
        });

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as AuthDebugPayload;
        const user = payload.user;

        if (cancelled) {
          return;
        }

        if (!payload.isAuthenticated || !user) {
          setAuthState(anonymousAuthState);
          return;
        }

        setAuthState((previous) => ({
          ...previous,
          isLoggedIn: true,
          isAdmin: Boolean(payload.isAdmin),
          userId: user.id,
          email: user.email
        }));
      } catch {
        // Ignore sync errors and keep server-derived state.
      }
    }

    void syncAuthState();

    return () => {
      cancelled = true;
    };
  }, [routeToken]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileMenuRequestedOpen(false);
      }
    };

    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  function openMobileMenu() {
    setMobileMenuOpenedAtRouteToken(routeToken);
    setMobileMenuRequestedOpen(true);
  }

  function handleMobileMenuOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setMobileMenuOpenedAtRouteToken(routeToken);
    }

    setMobileMenuRequestedOpen(nextOpen);
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });
    } finally {
      setAuthState(anonymousAuthState);
      setMobileMenuRequestedOpen(false);
      router.replace("/login");
      router.refresh();
    }
  }

  const navLinks = useMemo(
    () => [
      { href: "/", label: t("common.home") },
      { href: "/cottages", label: t("common.cottages") },
      { href: "/about", label: t("common.about") },
      { href: "/contact", label: t("common.contact") }
    ],
    [t]
  );

  const accountActions = useMemo<NavAction[]>(() => {
    if (!authState.isLoggedIn) {
      return [
        { href: "/login", label: t("nav.login"), icon: LogIn },
        { href: "/register", label: t("nav.register"), icon: UserPlus }
      ];
    }

    const actions: NavAction[] = [
      { href: "/dashboard", label: t("nav.dashboard"), icon: User }
    ];

    if (authState.isAdmin) {
      actions.push({ href: "/admin", label: t("nav.admin"), icon: Shield });
    }

    actions.push({
      href: "/api/auth/logout",
      label: t("nav.logout"),
      icon: LogOut,
      isLogout: true
    });

    return actions;
  }, [authState.isAdmin, authState.isLoggedIn, t]);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-2 text-lg font-semibold tracking-tight text-slate-900"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-white">
            <Image
              src="/robot.svg"
              alt={t("common.siteName")}
              width={24}
              height={24}
              className="h-6 w-6 object-contain"
              priority
            />
          </span>
          <span className="truncate">{t("common.siteName")}</span>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition",
                  active
                    ? "bg-emerald-100 text-emerald-800"
                    : "text-slate-600 hover:bg-emerald-50 hover:text-slate-900"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageToggle />
          <CartButton />
          {accountActions.map((action) => {
            const Icon = action.icon;

            if (action.isLogout) {
              return (
                <button
                  key={action.href}
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50"
                >
                  <Icon className="h-4 w-4" />
                  <span>{action.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={action.href}
                href={action.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50"
              >
                <Icon className="h-4 w-4" />
                <span>{action.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <CartButton />
          <button
            type="button"
            onClick={openMobileMenu}
            className="rounded-full border border-emerald-200 p-2 text-slate-700 transition hover:bg-emerald-50"
            aria-label={t("nav.openMenu")}
            aria-expanded={isMobileMenuOpen}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobileMenuDrawer
        open={isMobileMenuOpen}
        onOpenChange={handleMobileMenuOpenChange}
        siteName={t("common.siteName")}
        closeLabel={t("common.close")}
        navLinks={navLinks}
        accountActions={accountActions}
        pathname={pathname}
        onLogout={handleLogout}
        languageToggle={<LanguageToggle />}
      />
    </header>
  );
}
