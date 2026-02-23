"use client";

import Image from "next/image";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { MarketplaceListing } from "@/lib/marketplace/shared";
import { georgianCities } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

type UploadSignatureResponse = {
  signature: string;
  timestamp: number;
  folder: string;
  cloudName: string;
  apiKey: string;
};

type EditListingFormProps = {
  listing: MarketplaceListing;
  submitEndpoint?: string;
  successRedirect?: string;
  backHref?: string;
  backLabel?: {
    ka: string;
    en: string;
  };
};

export function EditListingForm({
  listing,
  submitEndpoint,
  successRedirect = "/dashboard",
  backHref = "/dashboard",
  backLabel
}: EditListingFormProps) {
  const router = useRouter();
  const { locale } = useLocale();

  const [title, setTitle] = useState(listing.title);
  const [description, setDescription] = useState(listing.description);
  const [phone, setPhone] = useState(listing.phone);
  const [city, setCity] = useState<string>(listing.city);
  const [pricePerNight, setPricePerNight] = useState<number>(listing.pricePerNight);
  const [imageUrl, setImageUrl] = useState(listing.imageUrl);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Edit listing",
        subtitle: "Update your listing details.",
        fieldTitle: "Title",
        fieldDescription: "Description (min. 20 characters)",
        fieldPhone: "Phone",
        fieldCity: "City",
        fieldPrice: "Price per night (GEL)",
        fieldImage: "New image (optional)",
        currentImage: "Current image",
        save: "Save changes",
        saving: "Saving...",
        back: "Back to dashboard",
        genericError: "Update failed.",
        descriptionError: "Description must be at least 20 characters.",
        signatureError: "Could not authorize image upload.",
        uploadError: "Image upload failed.",
        urlError: "Cloudinary image URL is missing."
      };
    }

    return {
      title: "ლისტინგის რედაქტირება",
      subtitle: "განაახლე შენი განცხადების დეტალები.",
      fieldTitle: "სათაური",
      fieldDescription: "აღწერა (მინ. 20 სიმბოლო)",
      fieldPhone: "ტელეფონი",
      fieldCity: "ქალაქი",
      fieldPrice: "ფასი/ღამე (GEL)",
      fieldImage: "ახალი სურათი (არასავალდებულო)",
      currentImage: "მიმდინარე სურათი",
      save: "ცვლილებების შენახვა",
      saving: "ინახება...",
      back: "დაბრუნება კაბინეტში",
      genericError: "განახლება ვერ შესრულდა.",
      descriptionError: "აღწერა უნდა იყოს მინიმუმ 20 სიმბოლო.",
      signatureError: "სურათის ავტორიზაცია ვერ შესრულდა.",
      uploadError: "სურათის ატვირთვა ვერ შესრულდა.",
      urlError: "სურათის ბმული ვერ მივიღეთ."
    };
  }, [locale]);

  const resolvedBackLabel = useMemo(() => {
    if (!backLabel) {
      return text.back;
    }

    return locale === "en" ? backLabel.en : backLabel.ka;
  }, [backLabel, locale, text.back]);

  async function uploadImageToCloudinary(file: File) {
    const signatureResponse = await fetch("/api/cloudinary/signature", {
      method: "POST"
    });

    if (!signatureResponse.ok) {
      throw new Error(text.signatureError);
    }

    const signaturePayload = (await signatureResponse.json()) as UploadSignatureResponse;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", signaturePayload.folder);
    formData.append("api_key", signaturePayload.apiKey);
    formData.append("timestamp", String(signaturePayload.timestamp));
    formData.append("signature", signaturePayload.signature);

    const uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${signaturePayload.cloudName}/image/upload`,
      {
        method: "POST",
        body: formData
      }
    );

    if (!uploadResponse.ok) {
      throw new Error(text.uploadError);
    }

    const uploadPayload = (await uploadResponse.json()) as { secure_url?: string };

    if (!uploadPayload.secure_url) {
      throw new Error(text.urlError);
    }

    return uploadPayload.secure_url;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      if (description.trim().length < 20) {
        throw new Error(text.descriptionError);
      }

      const nextImageUrl = imageFile ? await uploadImageToCloudinary(imageFile) : imageUrl;

      const response = await fetch(submitEndpoint ?? `/api/listings/${listing.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title,
          description,
          phone,
          city,
          pricePerNight,
          imageUrl: nextImageUrl
        })
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? text.genericError);
      }

      router.replace(successRedirect);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : text.genericError);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">{text.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{text.subtitle}</p>
      </header>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm text-slate-700 sm:col-span-2">
            <span>{text.fieldTitle}</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={120}
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="space-y-1.5 text-sm text-slate-700 sm:col-span-2">
            <span>{text.fieldDescription}</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              minLength={20}
              className="min-h-32 w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{text.fieldPhone}</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{text.fieldCity}</span>
            <select
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            >
              {georgianCities.map((cityOption) => (
                <option key={cityOption} value={cityOption}>
                  {cityOption}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{text.fieldPrice}</span>
            <input
              type="number"
              min={0}
              value={pricePerNight}
              onChange={(event) => setPricePerNight(Number(event.target.value))}
              required
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <div className="space-y-2 text-sm text-slate-700">
            <span>{text.currentImage}</span>
            <div className="relative h-24 w-32 overflow-hidden rounded-xl border border-emerald-100">
              <Image src={imageUrl} alt={title} fill sizes="128px" className="object-cover" />
            </div>
          </div>

          <label className="space-y-1.5 text-sm text-slate-700 sm:col-span-2">
            <span>{text.fieldImage}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                const selected = event.target.files?.[0] ?? null;
                setImageFile(selected);
                if (selected) {
                  setImageUrl(URL.createObjectURL(selected));
                }
              }}
              className="block w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-emerald-800"
            />
          </label>
        </div>

        {error ? (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? text.saving : text.save}
          </button>

          <button
            type="button"
            onClick={() => router.push(backHref)}
            className="rounded-xl border border-emerald-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50"
          >
            {resolvedBackLabel}
          </button>
        </div>
      </form>
    </section>
  );
}
