"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Crown, X } from "lucide-react";
import { useMemo, useState } from "react";

import { formatGel } from "@/lib/currency";
import { paidTierPricesGel } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

const tierOptions = [
  { value: "vip", label: "VIP", limit: 10 },
  { value: "vip_plus", label: "VIP+", limit: 25 },
  { value: "premium", label: "Premium", limit: "unlimited" }
] as const;

type UpgradeModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function UpgradeModal({ open, onOpenChange }: UpgradeModalProps) {
  const { locale } = useLocale();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Upgrade to VIP and add more cottages",
        subtitle: "Free accounts can publish up to 2 active listings.",
        close: "Close",
        perMonth: "/ month",
        loading: "Loading...",
        limit: "Limit",
        unlimited: "Unlimited",
        checkoutError: "Could not start checkout."
      };
    }

    return {
      title: "გააქტიურე VIP და დაამატე მეტი კოტეჯი",
      subtitle: "Free ანგარიშით შეგიძლია მხოლოდ 2 აქტიური ლისტინგის დამატება.",
      close: "დახურვა",
      perMonth: "/ თვე",
      loading: "იტვირთება...",
      limit: "ლიმიტი",
      unlimited: "ულიმიტო",
      checkoutError: "გადახდის დაწყება ვერ მოხერხდა."
    };
  }, [locale]);

  async function startCheckout(tier: "vip" | "vip_plus" | "premium") {
    setLoadingTier(tier);
    setError(null);

    try {
      const response = await fetch("/api/stripe/marketplace/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          type: "vip_upgrade",
          tier
        })
      });

      const payload = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !payload.url) {
        setError(payload.error ?? text.checkoutError);
        return;
      }

      window.location.assign(payload.url);
    } catch {
      setError(text.checkoutError);
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[120] bg-slate-950/45" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[130] w-[min(34rem,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-emerald-100 bg-white p-5 shadow-2xl">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-xl font-bold text-slate-900">{text.title}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-slate-600">
                {text.subtitle}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-full p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-slate-700"
                aria-label={text.close}
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="space-y-3">
            {tierOptions.map((option) => (
              <article
                key={option.value}
                className="flex items-center justify-between rounded-xl border border-emerald-100 p-3"
              >
                <div>
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Crown className="h-4 w-4 text-emerald-600" />
                    {option.label}
                  </p>
                  <p className="text-xs text-slate-600">
                    {text.limit}:{" "}
                    {typeof option.limit === "number"
                      ? `${option.limit}`
                      : text.unlimited}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startCheckout(option.value)}
                  disabled={loadingTier !== null}
                  className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loadingTier === option.value
                    ? text.loading
                    : `${formatGel(paidTierPricesGel[option.value], locale)} ${text.perMonth}`}
                </button>
              </article>
            ))}
          </div>

          {error ? (
            <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
