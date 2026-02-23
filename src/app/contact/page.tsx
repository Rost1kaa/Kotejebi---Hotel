"use client";

import { FormEvent, useMemo, useState } from "react";

import { useLocale } from "@/lib/providers/LocaleProvider";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const { t } = useLocale();
  const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isFormValid = useMemo(() => {
    return name.trim().length > 0 && emailPattern.test(email.trim()) && message.trim().length > 0;
  }, [email, message, name]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("idle");
    setStatusMessage(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus("error");
      setStatusMessage(t("contact.required"));
      return;
    }

    if (!emailPattern.test(email.trim())) {
      setStatus("error");
      setStatusMessage(t("contact.invalidEmail"));
      return;
    }

    if (!endpoint) {
      setStatus("error");
      setStatusMessage(t("contact.endpointMissing"));
      return;
    }

    setPending(true);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim()
        })
      });

      if (!response.ok) {
        setStatus("error");
        setStatusMessage(t("contact.error"));
        return;
      }

      setStatus("success");
      setStatusMessage(t("contact.success"));
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setStatusMessage(t("contact.error"));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-6">
      <header className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-3xl font-bold text-slate-900">{t("contact.title")}</h1>
        <p className="mt-3 text-slate-600">{t("contact.subtitle")}</p>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-4">
          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{t("contact.name")}</span>
            <input
              type="text"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="name"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{t("contact.email")}</span>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="space-y-1.5 text-sm text-slate-700">
            <span>{t("contact.message")}</span>
            <textarea
              name="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              required
              rows={6}
              className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        </div>

        {statusMessage ? (
          <p
            className={`mt-4 rounded-xl px-3 py-2 text-sm ${
              status === "success"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-rose-200 bg-rose-50 text-rose-700"
            }`}
            role={status === "success" ? "status" : "alert"}
          >
            {statusMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending || !isFormValid}
          className="mt-5 inline-flex rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? t("contact.sending") : t("contact.submit")}
        </button>
      </form>
    </section>
  );
}
