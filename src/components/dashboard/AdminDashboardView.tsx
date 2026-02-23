"use client";

import Link from "next/link";
import { BarChart3, Shield, Users } from "lucide-react";
import { useMemo, useState } from "react";

import type {
  AdminDashboardData,
  AdminDashboardListing,
  AdminDashboardUser
} from "@/lib/adminDashboard";
import { useLocale } from "@/lib/providers/LocaleProvider";

type AdminDashboardViewProps = {
  initialData: AdminDashboardData;
};

type AdminTab = "listings" | "users";

export function AdminDashboardView({ initialData }: AdminDashboardViewProps) {
  const { locale } = useLocale();

  const [activeTab, setActiveTab] = useState<AdminTab>("listings");
  const [listings, setListings] = useState<AdminDashboardListing[]>(initialData.listings);
  const [users, setUsers] = useState<AdminDashboardUser[]>(initialData.users);
  const [pendingListingId, setPendingListingId] = useState<string | null>(null);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Admin Dashboard",
        subtitle: "Manage listings, users, and moderation in one place.",
        totalUsers: "Total users",
        totalListings: "Total listings",
        pendingListings: "Pending listings",
        tabListings: "Listings",
        tabUsers: "Users",
        listingTitle: "Listing",
        listingCity: "City",
        listingTier: "Tier",
        listingStatus: "Status",
        listingOwner: "Owner",
        listingActions: "Actions",
        statusActive: "Active",
        statusArchived: "Disabled",
        activate: "Approve",
        disable: "Disable",
        delete: "Delete",
        viewEdit: "View / edit",
        deleting: "Deleting...",
        role: "Role",
        roleUser: "User",
        roleAdmin: "Admin",
        listingsEmpty: "No listings found.",
        usersEmpty: "No users found.",
        updateRole: "Save role",
        updatingRole: "Saving...",
        saved: "Changes saved successfully.",
        failed: "Operation failed. Please try again."
      };
    }

    return {
      title: "ადმინის პანელი",
      subtitle: "მართე ლისტინგები, მომხმარებლები და მოდერაცია ერთ სივრცეში.",
      totalUsers: "მომხმარებლები",
      totalListings: "ლისტინგები",
      pendingListings: "მოლოდინში",
      tabListings: "ლისტინგები",
      tabUsers: "მომხმარებლები",
      listingTitle: "ლისტინგი",
      listingCity: "ქალაქი",
      listingTier: "ტარი",
      listingStatus: "სტატუსი",
      listingOwner: "მფლობელი",
      listingActions: "ქმედებები",
      statusActive: "აქტიური",
      statusArchived: "გამორთული",
      activate: "დადასტურება",
      disable: "გამორთვა",
      delete: "წაშლა",
      viewEdit: "ნახვა / რედაქტირება",
      deleting: "იშლება...",
      role: "როლი",
      roleUser: "მომხმარებელი",
      roleAdmin: "ადმინი",
      listingsEmpty: "ლისტინგები ვერ მოიძებნა.",
      usersEmpty: "მომხმარებლები ვერ მოიძებნა.",
      updateRole: "როლის შენახვა",
      updatingRole: "ინახება...",
      saved: "ცვლილება წარმატებით შეინახა.",
      failed: "ოპერაცია ვერ შესრულდა. სცადე თავიდან."
    };
  }, [locale]);

  const stats = useMemo(() => {
    return {
      totalUsers: users.length || initialData.stats.totalUsers,
      totalListings: listings.length || initialData.stats.totalListings,
      pendingListings:
        listings.filter((item) => item.status !== "active").length ||
        initialData.stats.pendingListings
    };
  }, [
    initialData.stats.pendingListings,
    initialData.stats.totalListings,
    initialData.stats.totalUsers,
    listings,
    users.length
  ]);

  function resetAlerts() {
    setMessage(null);
    setError(null);
  }

  async function handleListingStatusChange(id: string, status: "active" | "archived") {
    setPendingListingId(id);
    resetAlerts();

    try {
      const response = await fetch(`/api/admin/marketplace/listings/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error();
      }

      setListings((previous) =>
        previous.map((item) => (item.id === id ? { ...item, status } : item))
      );
      setMessage(text.saved);
    } catch {
      setError(text.failed);
    } finally {
      setPendingListingId(null);
    }
  }

  async function handleListingDelete(id: string) {
    setPendingListingId(id);
    resetAlerts();

    try {
      const response = await fetch(`/api/admin/marketplace/listings/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error();
      }

      setListings((previous) => previous.filter((item) => item.id !== id));
      setMessage(text.saved);
    } catch {
      setError(text.failed);
    } finally {
      setPendingListingId(null);
    }
  }

  async function handleUserRoleChange(id: string, role: "user" | "admin") {
    setPendingUserId(id);
    resetAlerts();

    try {
      const response = await fetch(`/api/admin/marketplace/users/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ role })
      });

      if (!response.ok) {
        throw new Error();
      }

      setUsers((previous) =>
        previous.map((item) => (item.id === id ? { ...item, role } : item))
      );
      setMessage(text.saved);
    } catch {
      setError(text.failed);
    } finally {
      setPendingUserId(null);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">{text.title}</h1>
        <p className="mt-2 text-sm text-slate-600">{text.subtitle}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="inline-flex items-center gap-2 text-sm text-slate-500">
            <Users className="h-4 w-4 text-emerald-600" />
            {text.totalUsers}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalUsers}</p>
        </article>

        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="inline-flex items-center gap-2 text-sm text-slate-500">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            {text.totalListings}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalListings}</p>
        </article>

        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="inline-flex items-center gap-2 text-sm text-slate-500">
            <Shield className="h-4 w-4 text-emerald-600" />
            {text.pendingListings}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.pendingListings}</p>
        </article>
      </div>

      {message ? (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}

      {error ? (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="rounded-3xl border border-emerald-100 bg-white shadow-sm">
        <div className="flex border-b border-emerald-100 p-2">
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "listings"
                ? "bg-emerald-100 text-emerald-800"
                : "text-slate-600 hover:bg-emerald-50"
            }`}
          >
            {text.tabListings}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "users"
                ? "bg-emerald-100 text-emerald-800"
                : "text-slate-600 hover:bg-emerald-50"
            }`}
          >
            {text.tabUsers}
          </button>
        </div>

        {activeTab === "listings" ? (
          listings.length === 0 ? (
            <p className="p-6 text-sm text-slate-600">{text.listingsEmpty}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="bg-emerald-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">{text.listingTitle}</th>
                    <th className="px-4 py-3">{text.listingCity}</th>
                    <th className="px-4 py-3">{text.listingTier}</th>
                    <th className="px-4 py-3">{text.listingStatus}</th>
                    <th className="px-4 py-3">{text.listingOwner}</th>
                    <th className="px-4 py-3">{text.listingActions}</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((item) => {
                    const isPending = pendingListingId === item.id;
                    const isActive = item.status === "active";

                    return (
                      <tr key={item.id} className="border-t border-emerald-100">
                        <td className="px-4 py-3 font-medium text-slate-900">{item.title}</td>
                        <td className="px-4 py-3 text-slate-700">{item.city}</td>
                        <td className="px-4 py-3 text-slate-700">{item.tier}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              isActive
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {isActive ? text.statusActive : text.statusArchived}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{item.ownerEmail ?? "-"}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/admin/listings/${item.id}/edit`}
                              className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50"
                            >
                              {text.viewEdit}
                            </Link>

                            <button
                              type="button"
                              onClick={() =>
                                handleListingStatusChange(item.id, isActive ? "archived" : "active")
                              }
                              disabled={isPending}
                              className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 disabled:opacity-60"
                            >
                              {isActive ? text.disable : text.activate}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleListingDelete(item.id)}
                              disabled={isPending}
                              className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                            >
                              {isPending ? text.deleting : text.delete}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : users.length === 0 ? (
          <p className="p-6 text-sm text-slate-600">{text.usersEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-emerald-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">{text.role}</th>
                  <th className="px-4 py-3">Listings</th>
                  <th className="px-4 py-3">{text.listingActions}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => {
                  const isPending = pendingUserId === item.id;
                  const nextRole = item.role === "admin" ? "user" : "admin";

                  return (
                    <tr key={item.id} className="border-t border-emerald-100">
                      <td className="px-4 py-3 text-slate-700">{item.email ?? "-"}</td>
                      <td className="px-4 py-3 text-slate-700">{item.fullName ?? "-"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            item.role === "admin"
                              ? "bg-violet-100 text-violet-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {item.role === "admin" ? text.roleAdmin : text.roleUser}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{item.listingCount}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleUserRoleChange(item.id, nextRole)}
                          disabled={isPending}
                          className="rounded-lg border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 disabled:opacity-60"
                        >
                          {isPending ? text.updatingRole : text.updateRole}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
