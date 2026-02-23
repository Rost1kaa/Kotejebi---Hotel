"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Crown, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { TagPurchaseButton } from "@/components/marketplace/TagPurchaseButton";
import { UpgradeModal } from "@/components/marketplace/UpgradeModal";
import { formatGel } from "@/lib/currency";
import type { MarketplaceListing, VipTier } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

type UserDashboardViewProps = {
  userName: string;
  userEmail: string;
  listings: MarketplaceListing[];
  stats: {
    vipTier: VipTier;
    vipExpiresAt: string | null;
    activeCount: number;
    limitCount: number;
  };
};

function formatTierLabel(tier: VipTier | MarketplaceListing["tier"]) {
  if (tier === "vip_plus") {
    return "VIP+";
  }
  if (tier === "premium") {
    return "Premium";
  }
  if (tier === "vip") {
    return "VIP";
  }
  return "Free";
}

function tierBadgeClass(tier: MarketplaceListing["tier"]) {
  if (tier === "premium") {
    return "bg-amber-100 text-amber-700";
  }
  if (tier === "vip_plus") {
    return "bg-violet-100 text-violet-700";
  }
  if (tier === "vip") {
    return "bg-sky-100 text-sky-700";
  }
  return "bg-slate-100 text-slate-700";
}

export function UserDashboardView({ userName, userEmail, listings, stats }: UserDashboardViewProps) {
  const { locale } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [items, setItems] = useState(listings);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        greeting: "Hello",
        subtitle: "Manage your listings and account settings.",
        createListing: "Add listing",
        logout: "Logout",
        activeListings: "Active listings",
        listingLimit: "Listing limit",
        currentPlan: "Current plan",
        unlimited: "Unlimited",
        upgradePrompt: "Upgrade to VIP to publish more listings.",
        upgradeButton: "Upgrade",
        listingsTitle: "My listings",
        empty: "You do not have any listings yet.",
        edit: "Edit",
        delete: "Delete",
        deleting: "Deleting...",
        call: "Call",
        paymentSuccess: "Payment completed successfully.",
        paymentCancelled: "Payment was cancelled.",
        confirmDelete: "Delete this listing?"
      };
    }

    return {
      greeting: "გამარჯობა",
      subtitle: "აქედან მართავ შენს ლისტინგებს და ანგარიშს.",
      createListing: "ლისტინგის დამატება",
      logout: "გასვლა",
      activeListings: "აქტიური ლისტინგები",
      listingLimit: "ლისტინგების ლიმიტი",
      currentPlan: "მიმდინარე პაკეტი",
      unlimited: "ულიმიტო",
      upgradePrompt: "VIP აქტივაციით შეძლებ მეტი ლისტინგის გამოქვეყნებას.",
      upgradeButton: "განახლება",
      listingsTitle: "ჩემი ლისტინგები",
      empty: "ჯერ არცერთი ლისტინგი არ დაგიმატებია.",
      edit: "რედაქტირება",
      delete: "წაშლა",
      deleting: "იშლება...",
      call: "დარეკვა",
      paymentSuccess: "გადახდა წარმატებით დასრულდა.",
      paymentCancelled: "გადახდა გაუქმდა.",
      confirmDelete: "მართლა გინდა ამ ლისტინგის წაშლა?"
    };
  }, [locale]);

  const limitText = stats.limitCount >= 2147483647 ? text.unlimited : String(stats.limitCount);
  const paymentStatus = searchParams.get("payment");

  async function handleDelete(listingId: string) {
    const confirmed = window.confirm(text.confirmDelete);
    if (!confirmed) {
      return;
    }

    setDeletingId(listingId);

    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        return;
      }

      setItems((prev) => prev.filter((item) => item.id !== listingId));
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <section className="space-y-6">
        <header className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {text.greeting}, {userName} 👋
              </h1>
              <p className="mt-2 text-sm text-slate-600">{text.subtitle}</p>
              <p className="mt-1 text-xs text-slate-500">{userEmail}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/listings/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-500"
              >
                <Plus className="h-4 w-4" />
                <span>{text.createListing}</span>
              </Link>

              <Link
                href="/auth/logout"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50"
              >
                <LogOut className="h-4 w-4" />
                <span>{text.logout}</span>
              </Link>
            </div>
          </div>
        </header>

        {paymentStatus === "success" ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {text.paymentSuccess}
          </p>
        ) : null}

        {paymentStatus === "cancelled" ? (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {text.paymentCancelled}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-3">
          <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{text.activeListings}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{stats.activeCount}</p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{text.listingLimit}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{limitText}</p>
          </article>
          <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{text.currentPlan}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-2xl font-bold text-slate-900">
              <Crown className="h-5 w-5 text-emerald-600" />
              {formatTierLabel(stats.vipTier)}
            </p>
          </article>
        </div>

        {stats.activeCount >= stats.limitCount && stats.limitCount < 2147483647 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm text-amber-900">{text.upgradePrompt}</p>
            <button
              type="button"
              onClick={() => setShowUpgradeModal(true)}
              className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500"
            >
              {text.upgradeButton}
            </button>
          </div>
        ) : null}

        <section className="space-y-3 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">{text.listingsTitle}</h2>
            <Link
              href="/dashboard/listings/new"
              className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              + {text.createListing}
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-6 text-sm text-slate-600">
              {text.empty}
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-2xl border border-emerald-100">
                  <div className="relative h-40">
                    <Image src={item.imageUrl} alt={item.title} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" />
                    <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${tierBadgeClass(item.tier)}`}>
                      {formatTierLabel(item.tier)}
                    </span>
                  </div>

                  <div className="space-y-2 p-4">
                    <h3 className="line-clamp-1 text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="line-clamp-2 text-sm text-slate-600">{item.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{item.city}</span>
                      <span className="font-semibold text-slate-900">{formatGel(item.pricePerNight, locale)}</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`tel:${item.phone}`}
                        className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-emerald-50"
                      >
                        {text.call}
                      </a>

                      <Link
                        href={`/dashboard/listings/${item.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-emerald-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        {text.edit}
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingId === item.id ? text.deleting : text.delete}
                      </button>
                    </div>

                    <TagPurchaseButton listingId={item.id} currentTier={item.tier} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      <UpgradeModal open={showUpgradeModal} onOpenChange={setShowUpgradeModal} />
    </>
  );
}
