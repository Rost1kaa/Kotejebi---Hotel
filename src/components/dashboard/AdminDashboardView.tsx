"use client";

import Image from "next/image";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { Cottage } from "@/lib/cottagesDb";
import { formatGel } from "@/lib/currency";
import { useLocale } from "@/lib/providers/LocaleProvider";

type AdminDashboardViewProps = {
  cottages: Cottage[];
};

type UploadSignatureResponse = {
  signature: string;
  timestamp: number;
  folder: string;
  cloudName: string;
  apiKey: string;
};

const categoryOptions = ["family", "romantic", "luxury", "mountain"];

export function AdminDashboardView({ cottages }: AdminDashboardViewProps) {
  const router = useRouter();
  const { locale, t } = useLocale();

  const [titleKa, setTitleKa] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descriptionKa, setDescriptionKa] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [locationKa, setLocationKa] = useState("");
  const [locationEn, setLocationEn] = useState("");
  const [category, setCategory] = useState("family");
  const [priceGel, setPriceGel] = useState(200);
  const [amenitiesRaw, setAmenitiesRaw] = useState("");
  const [allergensRaw, setAllergensRaw] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    return {
      total: cottages.length,
      published: cottages.filter((item) => item.isPublished).length,
      featured: cottages.filter((item) => item.isFeatured).length
    };
  }, [cottages]);

  async function uploadImageToCloudinary(file: File) {
    const signatureResponse = await fetch("/api/admin/cloudinary/signature", {
      method: "POST"
    });

    if (!signatureResponse.ok) {
      throw new Error("Signature request failed");
    }

    const signaturePayload = (await signatureResponse.json()) as UploadSignatureResponse;

    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("folder", signaturePayload.folder);
    uploadForm.append("api_key", signaturePayload.apiKey);
    uploadForm.append("timestamp", String(signaturePayload.timestamp));
    uploadForm.append("signature", signaturePayload.signature);

    const uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${signaturePayload.cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadForm
      }
    );

    if (!uploadResponse.ok) {
      throw new Error("Cloudinary upload failed");
    }

    const uploadPayload = (await uploadResponse.json()) as { secure_url?: string };

    if (!uploadPayload.secure_url) {
      throw new Error("Cloudinary URL missing");
    }

    return uploadPayload.secure_url;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    setError(null);

    try {
      if (!imageFile) {
        throw new Error(t("admin.error"));
      }

      const imageUrl = await uploadImageToCloudinary(imageFile);

      const response = await fetch("/api/admin/cottages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          titleKa,
          titleEn: titleEn || undefined,
          descriptionKa,
          descriptionEn: descriptionEn || undefined,
          locationKa,
          locationEn: locationEn || undefined,
          category,
          priceGel,
          amenities: amenitiesRaw
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          allergens: allergensRaw
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          imageUrl,
          isFeatured,
          isPublished
        })
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? t("admin.error"));
      }

      setMessage(t("admin.success"));
      setTitleKa("");
      setTitleEn("");
      setDescriptionKa("");
      setDescriptionEn("");
      setLocationKa("");
      setLocationEn("");
      setCategory("family");
      setPriceGel(200);
      setAmenitiesRaw("");
      setAllergensRaw("");
      setIsFeatured(false);
      setIsPublished(true);
      setImageFile(null);

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("admin.error"));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">{t("admin.title")}</h1>
        <p className="mt-2 text-sm text-slate-600">{t("admin.subtitle")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{t("admin.totalProducts")}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.total}</p>
        </article>
        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{t("admin.published")}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.published}</p>
        </article>
        <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">{t("admin.featured")}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.featured}</p>
        </article>
      </div>

      <section className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">{t("admin.addListing")}</h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.titleKa")}</span>
              <input
                value={titleKa}
                onChange={(event) => setTitleKa(event.target.value)}
                required
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.titleEn")}</span>
              <input
                value={titleEn}
                onChange={(event) => setTitleEn(event.target.value)}
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700 sm:col-span-2">
              <span>{t("admin.descriptionKa")}</span>
              <textarea
                value={descriptionKa}
                onChange={(event) => setDescriptionKa(event.target.value)}
                required
                className="min-h-24 w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700 sm:col-span-2">
              <span>{t("admin.descriptionEn")}</span>
              <textarea
                value={descriptionEn}
                onChange={(event) => setDescriptionEn(event.target.value)}
                className="min-h-24 w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.locationKa")}</span>
              <input
                value={locationKa}
                onChange={(event) => setLocationKa(event.target.value)}
                required
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.locationEn")}</span>
              <input
                value={locationEn}
                onChange={(event) => setLocationEn(event.target.value)}
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.category")}</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              >
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.price")}</span>
              <input
                type="number"
                min={0}
                value={priceGel}
                onChange={(event) => setPriceGel(Number(event.target.value))}
                required
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.amenities")}</span>
              <input
                value={amenitiesRaw}
                onChange={(event) => setAmenitiesRaw(event.target.value)}
                placeholder="Wi-Fi, Fireplace, Parking"
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{t("admin.allergens")}</span>
              <input
                value={allergensRaw}
                onChange={(event) => setAllergensRaw(event.target.value)}
                placeholder="none, breakfast"
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="space-y-1.5 text-sm text-slate-700 sm:col-span-2">
              <span>{t("admin.image")}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                required
                className="block w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-emerald-800"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(event) => setIsFeatured(event.target.checked)}
                className="h-4 w-4 rounded border-emerald-300 accent-emerald-500"
              />
              {t("admin.featuredToggle")}
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(event) => setIsPublished(event.target.checked)}
                className="h-4 w-4 rounded border-emerald-300 accent-emerald-500"
              />
              {t("admin.publishedToggle")}
            </label>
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

          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? t("common.loading") : t("admin.upload")}
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">
        <div className="border-b border-emerald-100 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{t("admin.tableTitle")}</h2>
        </div>

        {cottages.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">{t("admin.noData")}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-emerald-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Image</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {cottages.map((cottage) => (
                  <tr key={cottage.id} className="border-t border-emerald-100 text-slate-700">
                    <td className="px-4 py-3">
                      <div className="relative h-12 w-16 overflow-hidden rounded-lg bg-slate-100">
                        <Image
                          src={cottage.imageUrl}
                          alt={cottage.titleKa}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{cottage.titleKa}</td>
                    <td className="px-4 py-3">{cottage.category}</td>
                    <td className="px-4 py-3 font-semibold">{formatGel(cottage.priceGel, locale)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          cottage.isPublished
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {cottage.isPublished
                          ? t("admin.statusPublished")
                          : t("admin.statusDraft")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
