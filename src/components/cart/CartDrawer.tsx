"use client";

import Image from "next/image";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

import { useCartStore } from "@/lib/cartStore";
import { formatGel } from "@/lib/currency";
import { useLocale } from "@/lib/providers/LocaleProvider";

export function CartDrawer() {
  const { locale, t } = useLocale();
  const isOpen = useCartStore((state) => state.isOpen);
  const hydrated = useCartStore((state) => state.hydrated);
  const items = useCartStore((state) => state.items);
  const close = useCartStore((state) => state.close);
  const clear = useCartStore((state) => state.clear);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const subtotal = useCartStore((state) => state.getSubtotal());

  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [close, isOpen]);

  if (!hydrated) {
    return null;
  }

  async function handleCheckout() {
    if (items.length === 0) {
      return;
    }

    setCheckoutError(null);
    setCheckingOut(true);

    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity
          }))
        })
      });

      const payload = (await response.json()) as { error?: string; url?: string };

      if (!response.ok || !payload.url) {
        setCheckoutError(payload.error ?? t("cart.checkoutError"));
        return;
      }

      window.location.assign(payload.url);
    } catch {
      setCheckoutError(t("cart.checkoutError"));
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-hidden={!isOpen}
        tabIndex={isOpen ? 0 : -1}
        className={`fixed inset-0 z-40 bg-slate-950/35 transition-opacity duration-300 ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={close}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("cart.title")}
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-emerald-100 bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-emerald-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{t("cart.title")}</h2>
            <p className="text-sm text-slate-500">
              {items.length} {t("cart.totalItems")}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-slate-700"
            aria-label={t("common.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 p-5 text-center text-sm text-slate-600">
              {t("common.emptyCart")}
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.id} className="rounded-2xl border border-emerald-100 p-3">
                  <div className="flex gap-3">
                    <div className="relative h-16 w-20 overflow-hidden rounded-lg bg-slate-100">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-sm text-slate-500">{formatGel(item.priceGel, locale)}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-emerald-200 bg-white">
                          <button
                            type="button"
                            className="px-2 py-1 text-slate-600 hover:bg-emerald-50"
                            onClick={() => setQuantity(item.id, Math.max(1, item.quantity - 1))}
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="px-2 text-sm font-medium text-slate-800">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="px-2 py-1 text-slate-600 hover:bg-emerald-50"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t("common.remove")}
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="border-t border-emerald-100 px-5 py-4">
          <div className="mb-3 flex items-center justify-between text-sm text-slate-600">
            <span>{t("common.subtotal")}</span>
            <span className="text-base font-semibold text-slate-900">
              {formatGel(subtotal, locale)}
            </span>
          </div>

          {checkoutError ? (
            <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {checkoutError}
            </p>
          ) : null}

          <div className="grid gap-2">
            <button
              type="button"
              onClick={handleCheckout}
              disabled={items.length === 0 || checkingOut}
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
            >
              {checkingOut ? t("cart.processing") : t("cart.checkout")}
            </button>
            <button
              type="button"
              onClick={clear}
              disabled={items.length === 0}
              className="rounded-xl border border-emerald-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {t("common.clearCart")}
            </button>
          </div>
        </footer>
      </aside>
    </>
  );
}
