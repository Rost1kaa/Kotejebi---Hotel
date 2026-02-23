"use client";

import { ShoppingBag } from "lucide-react";

import { useCartStore } from "@/lib/cartStore";
import { useLocale } from "@/lib/providers/LocaleProvider";

export function CartButton() {
  const totalItems = useCartStore((state) => state.getTotalItems());
  const hydrated = useCartStore((state) => state.hydrated);
  const open = useCartStore((state) => state.open);
  const { t } = useLocale();

  const visibleTotalItems = hydrated ? totalItems : 0;

  return (
    <button
      type="button"
      onClick={open}
      className="relative inline-flex items-center justify-center rounded-full border border-emerald-200 bg-white p-2 text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
      aria-label={t("common.cart")}
    >
      <ShoppingBag className="h-5 w-5" />
      {visibleTotalItems > 0 ? (
        <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-[11px] font-semibold text-white">
          {visibleTotalItems}
        </span>
      ) : null}
    </button>
  );
}
