"use client";

import type { ReactNode } from "react";

import { CartDrawer } from "@/components/cart/CartDrawer";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import type { AuthState } from "@/lib/auth/serverState";

export function AppShell({
  children,
  initialAuthState
}: {
  children: ReactNode;
  initialAuthState: AuthState;
}) {
  return (
    <div className="min-h-screen overflow-x-clip bg-gradient-to-b from-white via-emerald-50/30 to-white text-slate-900">
      <SiteHeader initialAuthState={initialAuthState} />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}
