"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { type LucideIcon, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type NavLink = {
  href: string;
  label: string;
};

type AccountAction = {
  href: string;
  label: string;
  icon: LucideIcon;
  isLogout?: boolean;
};

type MobileMenuDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  siteName: string;
  closeLabel: string;
  navLinks: NavLink[];
  accountActions: AccountAction[];
  pathname: string;
  onLogout: () => void;
  languageToggle: ReactNode;
};

export function MobileMenuDrawer({
  open,
  onOpenChange,
  siteName,
  closeLabel,
  navLinks,
  accountActions,
  pathname,
  onLogout,
  languageToggle
}: MobileMenuDrawerProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const root = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;

    const previousBodyOverflow = body.style.overflow;
    const previousBodyPosition = body.style.position;
    const previousBodyTop = body.style.top;
    const previousBodyWidth = body.style.width;
    const previousBodyOverscrollBehavior = body.style.overscrollBehavior;
    const previousRootOverscrollBehavior = root.style.overscrollBehavior;

    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overscrollBehavior = "none";
    root.style.overscrollBehavior = "none";

    return () => {
      body.style.overflow = previousBodyOverflow;
      body.style.position = previousBodyPosition;
      body.style.top = previousBodyTop;
      body.style.width = previousBodyWidth;
      body.style.overscrollBehavior = previousBodyOverscrollBehavior;
      root.style.overscrollBehavior = previousRootOverscrollBehavior;

      window.scrollTo(0, scrollY);
    };
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-slate-950/45 transition-opacity duration-200 data-[state=closed]:opacity-0 data-[state=open]:opacity-100" />
        <Dialog.Content className="fixed right-0 top-0 z-[110] flex h-dvh w-[min(22rem,92vw)] flex-col border-l border-emerald-100 bg-white p-5 shadow-2xl outline-none transition-transform duration-300 ease-out data-[state=closed]:translate-x-full data-[state=open]:translate-x-0 transform-gpu will-change-transform">
          <Dialog.Title className="sr-only">{siteName}</Dialog.Title>

          <div className="mb-5 flex items-center justify-between">
            <p className="font-semibold text-slate-900">{siteName}</p>
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-full p-2 text-slate-600 transition hover:bg-emerald-50"
                aria-label={closeLabel}
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <nav className="space-y-1">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    "block rounded-xl px-4 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-emerald-100 text-emerald-800"
                      : "text-slate-700 hover:bg-emerald-50"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            {accountActions.map((action) => {
              const Icon = action.icon;
              const active = pathname === action.href;

              if (action.isLogout) {
                return (
                  <button
                    key={action.href}
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl border border-emerald-200 px-4 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-emerald-50"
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
                  onClick={() => onOpenChange(false)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition",
                    active
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-emerald-200 text-slate-700 hover:bg-emerald-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{action.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-emerald-100 pt-4">{languageToggle}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
