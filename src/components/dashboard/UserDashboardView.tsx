"use client";

import { useState } from "react";

import { formatGel } from "@/lib/currency";
import { useLocale } from "@/lib/providers/LocaleProvider";
import { cn } from "@/lib/utils";

type DashboardTab = "orders" | "profile" | "security";

type UserDashboardViewProps = {
  userName: string;
  userEmail: string;
};

type OrderItem = {
  id: string;
  date: string;
  totalGel: number;
  status: "completed" | "pending" | "cancelled";
};

const mockOrders: OrderItem[] = [
  { id: "#KO-1931", date: "2026-02-18", totalGel: 520, status: "completed" },
  { id: "#KO-1884", date: "2026-01-22", totalGel: 290, status: "pending" },
  { id: "#KO-1740", date: "2025-12-14", totalGel: 340, status: "cancelled" }
];

function getStatusColor(status: OrderItem["status"]) {
  if (status === "completed") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (status === "pending") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-rose-100 text-rose-700";
}

function getStatusLabel(status: OrderItem["status"], locale: "ka" | "en") {
  if (locale === "ka") {
    if (status === "completed") {
      return "დასრულებული";
    }
    if (status === "pending") {
      return "მოლოდინში";
    }
    return "გაუქმებული";
  }

  return status;
}

export function UserDashboardView({
  userName,
  userEmail
}: UserDashboardViewProps) {
  const { locale, t } = useLocale();

  const [tab, setTab] = useState<DashboardTab>("orders");
  const [profileName, setProfileName] = useState(userName);
  const [profileEmail, setProfileEmail] = useState(userEmail);
  const latestOrder = mockOrders[0];

  return (
    <section className="space-y-6">
      <header className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          {t("dashboard.greeting")}, {profileName || "მომხმარებელი"} 👋
        </h1>
        <p className="mt-2 text-sm text-slate-600">{t("dashboard.subtitle")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{t("dashboard.totalOrders")}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{mockOrders.length}</p>
        </article>
        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{t("dashboard.lastOrderStatus")}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {latestOrder ? getStatusLabel(latestOrder.status, locale) : "-"}
          </p>
        </article>
        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{t("dashboard.savedAddresses")}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">2</p>
        </article>
      </div>

      <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              tab === "orders"
                ? "bg-emerald-100 text-emerald-800"
                : "text-slate-600 hover:bg-emerald-50"
            )}
          >
            {t("dashboard.tabOrders")}
          </button>
          <button
            type="button"
            onClick={() => setTab("profile")}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              tab === "profile"
                ? "bg-emerald-100 text-emerald-800"
                : "text-slate-600 hover:bg-emerald-50"
            )}
          >
            {t("dashboard.tabProfile")}
          </button>
          <button
            type="button"
            onClick={() => setTab("security")}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              tab === "security"
                ? "bg-emerald-100 text-emerald-800"
                : "text-slate-600 hover:bg-emerald-50"
            )}
          >
            {t("dashboard.tabSecurity")}
          </button>
        </div>

        {tab === "orders" ? (
          <div className="space-y-3">
            {mockOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-emerald-100 p-4 transition hover:bg-emerald-50/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{order.id}</p>
                    <p className="text-xs text-slate-500">{order.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                        getStatusColor(order.status)
                      )}
                    >
                      {getStatusLabel(order.status, locale)}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      {formatGel(order.totalGel, locale)}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        {tab === "profile" ? (
          <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
            <h2 className="text-lg font-semibold text-slate-900">{t("dashboard.profileTitle")}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm text-slate-700">
                <span>{t("auth.fullName")}</span>
                <input
                  type="text"
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <label className="space-y-1.5 text-sm text-slate-700">
                <span>{t("auth.email")}</span>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(event) => setProfileEmail(event.target.value)}
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              {t("dashboard.saveChanges")}
            </button>
          </form>
        ) : null}

        {tab === "security" ? (
          <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
            <h2 className="text-lg font-semibold text-slate-900">{t("dashboard.securityTitle")}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm text-slate-700">
                <span>{t("auth.password")}</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <label className="space-y-1.5 text-sm text-slate-700">
                <span>{t("auth.confirmPassword")}</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              </label>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              {t("dashboard.saveChanges")}
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
