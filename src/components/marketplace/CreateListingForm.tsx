"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { TagPurchaseButton } from "@/components/marketplace/TagPurchaseButton";
import { UpgradeModal } from "@/components/marketplace/UpgradeModal";
import { georgianCities } from "@/lib/marketplace/shared";
import { useLocale } from "@/lib/providers/LocaleProvider";

type UploadSignatureResponse = {
  signature: string;
  timestamp: number;
  folder: string;
  cloudName: string;
  apiKey: string;
};

type RequestedTier = "normal" | "vip" | "vip_plus" | "premium";

export function CreateListingForm() {
  const router = useRouter();
  const { locale } = useLocale();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>(georgianCities[0]);
  const [pricePerNight, setPricePerNight] = useState<number>(100);
  const [requestedTier, setRequestedTier] = useState<RequestedTier>("normal");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [createdListingId, setCreatedListingId] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        title: "Create new cottage listing",
        subtitle: "Add your listing details and publish in minutes.",
        fieldTitle: "Title",
        fieldDescription: "Description (min. 20 characters)",
        fieldPhone: "Phone",
        fieldCity: "City",
        fieldPrice: "Price per night (GEL)",
        fieldTier: "Optional priority tag",
        fieldImage: "Image (Cloudinary)",
        submit: "Create listing",
        uploading: "Uploading...",
        success: "Listing created successfully.",
        chooseImage: "Image is required.",
        descriptionError: "Description must be at least 20 characters.",
        genericError: "Could not create listing.",
        signatureError: "Could not authorize image upload.",
        uploadError: "Image upload failed.",
        urlError: "Cloudinary image URL is missing.",
        payTag: "Finish payment to activate selected priority tag."
      };
    }

    return {
      title: "ახალი კოტეჯის დამატება",
      subtitle: "შეავსე ძირითადი ინფორმაცია და გამოაქვეყნე განცხადება რამდენიმე წუთში.",
      fieldTitle: "სათაური",
      fieldDescription: "აღწერა (მინ. 20 სიმბოლო)",
      fieldPhone: "ტელეფონი",
      fieldCity: "ქალაქი",
      fieldPrice: "ფასი/ღამე (GEL)",
      fieldTier: "სურვილისამებრ ტეგი",
      fieldImage: "სურათი (Cloudinary)",
      submit: "ლისტინგის დამატება",
      uploading: "იტვირთება...",
      success: "ლისტინგი წარმატებით დაემატა.",
      chooseImage: "სურათი აუცილებელია.",
      descriptionError: "აღწერა უნდა იყოს მინიმუმ 20 სიმბოლო.",
      genericError: "ლისტინგის დამატება ვერ შესრულდა.",
      signatureError: "სურათის ავტორიზაცია ვერ შესრულდა.",
      uploadError: "სურათის ატვირთვა ვერ შესრულდა.",
      urlError: "სურათის ბმული ვერ მივიღეთ.",
      payTag: "არჩეული პრიორიტეტული ტეგის გასააქტიურებლად დაასრულე გადახდა."
    };
  }, [locale]);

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
    setSuccess(null);
    setCreatedListingId(null);

    try {
      if (!imageFile) {
        throw new Error(text.chooseImage);
      }

      if (description.trim().length < 20) {
        throw new Error(text.descriptionError);
      }

      const imageUrl = await uploadImageToCloudinary(imageFile);

      const response = await fetch("/api/listings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title,
          description,
          phone,
          city,
          pricePerNight,
          imageUrl,
          requestedTier
        })
      });

      const payload = (await response.json()) as {
        listingId?: string;
        needsTagPurchase?: boolean;
        requestedTier?: RequestedTier;
        code?: string;
        error?: string;
      };

      if (!response.ok) {
        if (payload.code === "LIMIT_REACHED") {
          setShowUpgradeModal(true);
        }

        throw new Error(payload.error ?? text.genericError);
      }

      setSuccess(text.success);
      setCreatedListingId(payload.listingId ?? null);

      setTitle("");
      setDescription("");
      setPhone("");
      setCity(georgianCities[0]);
      setPricePerNight(100);
      setRequestedTier("normal");
      setImageFile(null);

      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : text.genericError);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <section className="space-y-4 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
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

            <label className="space-y-1.5 text-sm text-slate-700">
              <span>{text.fieldTier}</span>
              <select
                value={requestedTier}
                onChange={(event) => setRequestedTier(event.target.value as RequestedTier)}
                className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="normal">Normal</option>
                <option value="vip">VIP</option>
                <option value="vip_plus">VIP+</option>
                <option value="premium">Premium</option>
              </select>
            </label>

            <label className="space-y-1.5 text-sm text-slate-700 sm:col-span-2">
              <span>{text.fieldImage}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                required
                className="block w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-emerald-800"
              />
            </label>
          </div>

          {success ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {success}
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
            {pending ? text.uploading : text.submit}
          </button>
        </form>

        {createdListingId && requestedTier !== "normal" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <p className="mb-2 text-sm text-amber-900">{text.payTag}</p>
            <TagPurchaseButton listingId={createdListingId} currentTier="normal" />
          </div>
        ) : null}
      </section>

      <UpgradeModal open={showUpgradeModal} onOpenChange={setShowUpgradeModal} />
    </>
  );
}
