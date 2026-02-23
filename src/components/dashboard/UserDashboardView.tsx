"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Crown,
  Lock,
  Mail,
  Pencil,
  Plus,
  Trash2,
  UserCircle2
} from "lucide-react";
import { useMemo, useState } from "react";

import { formatGel } from "@/lib/currency";
import type { MarketplaceListing, VipTier } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

type UserDashboardViewProps = {
  userName: string;
  userEmail: string;
  userPhone: string | null;
  listings: MarketplaceListing[];
  stats: {
    vipTier: VipTier;
    vipExpiresAt: string | null;
    activeCount: number;
    limitCount: number;
  };
};

type DashboardTab = "overview" | "listings" | "profile" | "security";

function tierLabel(tier: VipTier) {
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

function listingTierBadge(tier: MarketplaceListing["tier"]) {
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

export function UserDashboardView({
  userName,
  userEmail,
  userPhone,
  listings,
  stats
}: UserDashboardViewProps) {
  const router = useRouter();
  const { locale } = useLocale();

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [items, setItems] = useState(listings);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [profileName, setProfileName] = useState(userName);
  const [profilePhone, setProfilePhone] = useState(userPhone ?? "");
  const [profilePending, setProfilePending] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordPending, setPasswordPending] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [emailPending, setEmailPending] = useState(false);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        greeting: "Hello",
        subtitle: "Manage your listings, profile details, and account security.",
        tabOverview: "Overview",
        tabListings: "Listings",
        tabProfile: "Profile",
        tabSecurity: "Security",
        totalListings: "Total listings",
        activeListings: "Active listings",
        accountTier: "Account tier",
        listingLimit: "Listing limit",
        unlimited: "Unlimited",
        addListing: "Add listing",
        emptyListings: "You have not published any listings yet.",
        edit: "Edit",
        delete: "Delete",
        deleting: "Deleting...",
        profileSaved: "Profile updated successfully.",
        listingDeleted: "Listing removed successfully.",
        saveProfile: "Save profile",
        fullName: "Full name",
        phone: "Phone",
        securityTitle: "Security settings",
        currentPassword: "Current password",
        newPassword: "New password",
        confirmPassword: "Confirm password",
        changePassword: "Change password",
        emailTitle: "Change email",
        newEmail: "New email",
        changeEmail: "Send confirmation",
        forgotPassword: "Forgot password?",
        passwordChanged: "Password updated successfully.",
        emailChanged: "Check your inbox and confirm the new email.",
        passwordMismatch: "New passwords do not match.",
        genericError: "Operation failed. Please try again."
      };
    }

    return {
      greeting: "გამარჯობა",
      subtitle: "მართე შენი ლისტინგები, პროფილი და უსაფრთხოების პარამეტრები.",
      tabOverview: "მიმოხილვა",
      tabListings: "ლისტინგები",
      tabProfile: "პროფილი",
      tabSecurity: "უსაფრთხოება",
      totalListings: "სულ ლისტინგები",
      activeListings: "აქტიური ლისტინგები",
      accountTier: "ანგარიშის ტარი",
      listingLimit: "ლისტინგის ლიმიტი",
      unlimited: "ულიმიტო",
      addListing: "ლისტინგის დამატება",
      emptyListings: "ჯერ ლისტინგი არ გაქვს დამატებული.",
      edit: "რედაქტირება",
      delete: "წაშლა",
      deleting: "იშლება...",
      profileSaved: "პროფილი წარმატებით განახლდა.",
      listingDeleted: "ლისტინგი წარმატებით წაიშალა.",
      saveProfile: "პროფილის შენახვა",
      fullName: "სახელი და გვარი",
      phone: "ტელეფონი",
      securityTitle: "უსაფრთხოების პარამეტრები",
      currentPassword: "მიმდინარე პაროლი",
      newPassword: "ახალი პაროლი",
      confirmPassword: "გაიმეორე პაროლი",
      changePassword: "პაროლის შეცვლა",
      emailTitle: "ელფოსტის შეცვლა",
      newEmail: "ახალი ელფოსტა",
      changeEmail: "დადასტურების გაგზავნა",
      forgotPassword: "დაგავიწყდა პაროლი?",
      passwordChanged: "პაროლი წარმატებით განახლდა.",
      emailChanged: "დაადასტურე ახალი ელფოსტა წერილში მიღებული ბმულით.",
      passwordMismatch: "ახალი პაროლები არ ემთხვევა.",
      genericError: "ოპერაცია ვერ შესრულდა. სცადე თავიდან."
    };
  }, [locale]);

  const activeListingsCount = useMemo(
    () => items.filter((item) => item.status === "active").length,
    [items]
  );

  const listingLimitLabel =
    stats.limitCount > 1_000_000_000 ? text.unlimited : String(stats.limitCount);

  function resetAlerts() {
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  async function handleListingDelete(listingId: string) {
    setPendingDeleteId(listingId);
    resetAlerts();

    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error();
      }

      setItems((previous) => previous.filter((item) => item.id !== listingId));
      setSuccessMessage(text.listingDeleted);
      router.refresh();
    } catch {
      setErrorMessage(text.genericError);
    } finally {
      setPendingDeleteId(null);
    }
  }

  async function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfilePending(true);
    resetAlerts();

    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fullName: profileName,
          phone: profilePhone
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error ?? text.genericError);
      }

      setSuccessMessage(text.profileSaved);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : text.genericError);
    } finally {
      setProfilePending(false);
    }
  }

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      setErrorMessage(text.passwordMismatch);
      setSuccessMessage(null);
      return;
    }

    setPasswordPending(true);
    resetAlerts();

    try {
      const response = await fetch("/api/account/security/password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error ?? text.genericError);
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMessage(text.passwordChanged);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : text.genericError);
    } finally {
      setPasswordPending(false);
    }
  }

  async function handleEmailSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailPending(true);
    resetAlerts();

    try {
      const response = await fetch("/api/account/security/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: newEmail
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error ?? text.genericError);
      }

      setNewEmail("");
      setSuccessMessage(text.emailChanged);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : text.genericError);
    } finally {
      setEmailPending(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          {text.greeting}, {profileName} 👋
        </h1>
        <p className="mt-2 text-sm text-slate-600">{text.subtitle}</p>
        <p className="mt-1 text-xs text-slate-500">{userEmail}</p>
      </header>

      {successMessage ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {successMessage}
        </p>
      ) : null}

      {errorMessage ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {errorMessage}
        </p>
      ) : null}

      <div className="rounded-3xl border border-emerald-100 bg-white shadow-sm">
        <div className="flex flex-wrap gap-2 border-b border-emerald-100 p-2">
          {[
            { key: "overview", label: text.tabOverview },
            { key: "listings", label: text.tabListings },
            { key: "profile", label: text.tabProfile },
            { key: "security", label: text.tabSecurity }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as DashboardTab)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.key
                  ? "bg-emerald-100 text-emerald-800"
                  : "text-slate-600 hover:bg-emerald-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === "overview" ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <article className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
                <p className="text-sm text-slate-500">{text.totalListings}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{items.length}</p>
              </article>

              <article className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
                <p className="text-sm text-slate-500">{text.activeListings}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{activeListingsCount}</p>
              </article>

              <article className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
                <p className="text-sm text-slate-500">{text.accountTier}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-2xl font-bold text-slate-900">
                  <Crown className="h-5 w-5 text-emerald-600" />
                  {tierLabel(stats.vipTier)}
                </p>
              </article>

              <article className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4">
                <p className="text-sm text-slate-500">{text.listingLimit}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{listingLimitLabel}</p>
              </article>
            </div>
          ) : null}

          {activeTab === "listings" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">{text.tabListings}</h2>
                <Link
                  href="/listings/new"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-sm font-medium text-emerald-950 transition hover:bg-emerald-500"
                >
                  <Plus className="h-4 w-4" />
                  {text.addListing}
                </Link>
              </div>

              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-6 text-sm text-slate-600">
                  {text.emptyListings}
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((item) => (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-2xl border border-emerald-100"
                    >
                      <div className="relative h-40">
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          className="object-cover"
                        />
                        <span
                          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${listingTierBadge(item.tier)}`}
                        >
                          {item.tier}
                        </span>
                      </div>

                      <div className="space-y-2 p-4">
                        <h3 className="line-clamp-1 text-base font-semibold text-slate-900">
                          {item.title}
                        </h3>
                        <p className="line-clamp-2 text-sm text-slate-600">{item.description}</p>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500">{item.city}</span>
                          <span className="font-semibold text-slate-900">
                            {formatGel(item.pricePerNight, locale)}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/dashboard/listings/${item.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-emerald-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            {text.edit}
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleListingDelete(item.id)}
                            disabled={pendingDeleteId === item.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {pendingDeleteId === item.id ? text.deleting : text.delete}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "profile" ? (
            <form onSubmit={handleProfileSubmit} className="grid gap-4 md:max-w-lg">
              <label className="space-y-1.5 text-sm text-slate-700">
                <span className="inline-flex items-center gap-1">
                  <UserCircle2 className="h-4 w-4 text-emerald-700" />
                  {text.fullName}
                </span>
                <input
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  required
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <label className="space-y-1.5 text-sm text-slate-700">
                <span>{text.phone}</span>
                <input
                  value={profilePhone}
                  onChange={(event) => setProfilePhone(event.target.value)}
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <button
                type="submit"
                disabled={profilePending}
                className="w-fit rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {profilePending ? "..." : text.saveProfile}
              </button>
            </form>
          ) : null}

          {activeTab === "security" ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={handlePasswordSubmit}
                className="space-y-3 rounded-2xl border border-emerald-100 p-4"
              >
                <h3 className="inline-flex items-center gap-1 text-base font-semibold text-slate-900">
                  <Lock className="h-4 w-4 text-emerald-700" />
                  {text.changePassword}
                </h3>

                <label className="space-y-1.5 text-sm text-slate-700">
                  <span>{text.currentPassword}</span>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                </label>

                <label className="space-y-1.5 text-sm text-slate-700">
                  <span>{text.newPassword}</span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                </label>

                <label className="space-y-1.5 text-sm text-slate-700">
                  <span>{text.confirmPassword}</span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                </label>

                <button
                  type="submit"
                  disabled={passwordPending}
                  className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {passwordPending ? "..." : text.changePassword}
                </button>
              </form>

              <form
                onSubmit={handleEmailSubmit}
                className="space-y-3 rounded-2xl border border-emerald-100 p-4"
              >
                <h3 className="inline-flex items-center gap-1 text-base font-semibold text-slate-900">
                  <Mail className="h-4 w-4 text-emerald-700" />
                  {text.emailTitle}
                </h3>

                <label className="space-y-1.5 text-sm text-slate-700">
                  <span>{text.newEmail}</span>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(event) => setNewEmail(event.target.value)}
                    required
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                </label>

                <button
                  type="submit"
                  disabled={emailPending}
                  className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {emailPending ? "..." : text.changeEmail}
                </button>

                <Link
                  href="/forgot-password"
                  className="block text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                >
                  {text.forgotPassword}
                </Link>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
