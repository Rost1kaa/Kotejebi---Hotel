"use client";

import { Star } from "lucide-react";
import { useMemo, useState } from "react";

import { formatGel } from "@/lib/currency";
import { paidTierPricesGel, type ListingTier } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

type TagPurchaseButtonProps = {
  listingId: string;
  currentTier: ListingTier;
};

const tierOptions = [
  { value: "vip", label: "VIP" },
  { value: "vip_plus", label: "VIP+" },
  { value: "premium", label: "Premium" }
] as const;

const tierRank: Record<ListingTier, number> = {
  normal: 0,
  vip: 1,
  vip_plus: 2,
  premium: 3
};

export function TagPurchaseButton({ listingId, currentTier }: TagPurchaseButtonProps) {
  const { locale } = useLocale();

  const [selectedTier, setSelectedTier] = useState<"vip" | "vip_plus" | "premium">("vip");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Priority tag",
        loading: "Loading...",
        cannotDowngrade: "Selected tier is lower than current listing tier.",
        purchaseError: "Could not purchase listing tag."
      };
    }

    return {
      title: "პრიორიტეტული ტეგი",
      loading: "იტვირთება...",
      cannotDowngrade: "არჩეული ტეგი მიმდინარე ტეგზე დაბალი ან ტოლია.",
      purchaseError: "ტეგის შეძენა ვერ შესრულდა."
    };
  }, [locale]);

  const isDowngrade = useMemo(() => {
    return tierRank[selectedTier] <= tierRank[currentTier];
  }, [currentTier, selectedTier]);

  async function handlePurchase() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/stripe/marketplace/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          type: "listing_tag",
          listingId,
          tier: selectedTier
        })
      });

      const payload = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !payload.url) {
        setError(payload.error ?? text.purchaseError);
        return;
      }

      window.location.assign(payload.url);
    } catch {
      setError(text.purchaseError);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-emerald-100 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{text.title}</p>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectedTier}
          onChange={(event) => setSelectedTier(event.target.value as "vip" | "vip_plus" | "premium")}
          className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-sm outline-none focus:border-emerald-400"
        >
          {tierOptions.map((tier) => (
            <option key={tier.value} value={tier.value}>
              {tier.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handlePurchase}
          disabled={pending || isDowngrade}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Star className="h-4 w-4" />
          {pending
            ? text.loading
            : `${formatGel(paidTierPricesGel[selectedTier], locale)} (${selectedTier})`}
        </button>
      </div>

      {isDowngrade ? <p className="text-xs text-amber-700">{text.cannotDowngrade}</p> : null}
      {error ? <p className="text-xs text-rose-700">{error}</p> : null}
    </div>
  );
}
