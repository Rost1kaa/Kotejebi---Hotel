"use client";

import {
  Clock3,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Youtube
} from "lucide-react";
import { FormEvent, useMemo, useState, type SVGProps } from "react";

import { useLocale } from "@/lib/providers/LocaleProvider";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormStatus = "idle" | "success" | "error";

type FieldErrors = {
  name?: string;
  email?: string;
  topic?: string;
  message?: string;
  form?: string;
};

function TikTokIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" {...props}>
      <path d="M15.8 4.5c.5 1.4 1.7 2.6 3.1 3.1v2.8c-1.2 0-2.3-.3-3.3-.8v4.8c0 3.3-2.7 6-6 6a6 6 0 1 1 0-12c.5 0 .9.1 1.3.2v3c-.4-.2-.8-.3-1.3-.3a3.1 3.1 0 1 0 3.1 3.1V3.6h3.1v.9Z" />
    </svg>
  );
}

export default function ContactPage() {
  const { locale } = useLocale();
  const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  const text = useMemo(() => {
    if (locale === "en") {
      return {
        heroTitle: "Contact Us",
        heroSubtitle: "Have a question or suggestion? Send us a message and we will reply quickly.",
        formTitle: "Send us a message",
        formSubtitle: "We usually respond within one business day.",
        name: "Name",
        email: "Email",
        topic: "Topic",
        message: "Message",
        messageHint: "Minimum 10 characters",
        selectTopic: "Select topic",
        submit: "Send message",
        sending: "Sending...",
        success: "Message sent ✅ We will contact you shortly.",
        error: "Something went wrong. Please try again.",
        requiredName: "Please enter your name.",
        requiredEmail: "Please enter your email.",
        invalidEmail: "Please enter a valid email address.",
        requiredTopic: "Please select a topic.",
        requiredMessage: "Please enter a message.",
        shortMessage: "Message must be at least 10 characters.",
        endpointMissing: "Formspree endpoint is not configured.",
        officeTitle: "Our Office",
        officeAddress: "Tbilisi, near Akhmeteli Metro",
        phoneLabel: "Phone",
        emailLabel: "Email",
        hoursLabel: "Working hours",
        hoursValue: "Mon-Sat 10:00-19:00",
        socialsTitle: "Social media",
        mapTitle: "Location",
        mapFrameTitle: "Akhmeteli Theatre, Tbilisi map",
        topics: [
          "General question",
          "Add a cottage",
          "VIP / Payment",
          "Technical issue",
          "Partnership"
        ]
      };
    }

    return {
      heroTitle: "დაგვიკავშირდი",
      heroSubtitle: "გაქვს კითხვა ან შეთავაზება? მოგვწერე და სწრაფად გიპასუხებთ.",
      formTitle: "მოგვწერე შეტყობინება",
      formSubtitle: "როგორც წესი, 1 სამუშაო დღეში გპასუხობთ.",
      name: "სახელი",
      email: "ელფოსტა",
      topic: "თემა",
      message: "შეტყობინება",
      messageHint: "მინიმუმ 10 სიმბოლო",
      selectTopic: "აირჩიე თემა",
      submit: "შეტყობინების გაგზავნა",
      sending: "იგზავნება...",
      success: "შეტყობინება გაიგზავნა ✅ მალე დაგიკავშირდებით.",
      error: "დაფიქსირდა შეცდომა. სცადე თავიდან.",
      requiredName: "გთხოვ მიუთითე სახელი.",
      requiredEmail: "გთხოვ მიუთითე ელფოსტა.",
      invalidEmail: "გთხოვ მიუთითე სწორი ელფოსტა.",
      requiredTopic: "გთხოვ აირჩიე თემა.",
      requiredMessage: "გთხოვ შეავსე შეტყობინება.",
      shortMessage: "შეტყობინება უნდა იყოს მინიმუმ 10 სიმბოლო.",
      endpointMissing: "Formspree endpoint არ არის კონფიგურირებული.",
      officeTitle: "ჩვენი ოფისი",
      officeAddress: "თბილისი, ახმეტელის მეტროსთან",
      phoneLabel: "ტელეფონი",
      emailLabel: "ელფოსტა",
      hoursLabel: "სამუშაო საათები",
      hoursValue: "ორშ-შაბ 10:00-19:00",
      socialsTitle: "სოციალური ქსელები",
      mapTitle: "ადგილმდებარეობა",
      mapFrameTitle: "ახმეტელის თეატრი, თბილისი - რუკა",
      topics: [
        "ზოგადი კითხვა",
        "კოტეჯის დამატება",
        "VIP / გადახდა",
        "ტექნიკური პრობლემა",
        "პარტნიორობა"
      ]
    };
  }, [locale]);

  const socialLinks = useMemo(
    () => [
      { label: "Facebook", href: "https://facebook.com", icon: Facebook },
      { label: "Instagram", href: "https://instagram.com", icon: Instagram },
      { label: "TikTok", href: "https://tiktok.com", icon: TikTokIcon },
      { label: "YouTube", href: "https://youtube.com", icon: Youtube }
    ],
    []
  );

  const isFormValid = useMemo(() => {
    return (
      name.trim().length > 0 &&
      emailPattern.test(email.trim()) &&
      topic.trim().length > 0 &&
      message.trim().length >= 10
    );
  }, [email, message, name, topic]);

  function validate() {
    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = text.requiredName;
    }

    if (!email.trim()) {
      nextErrors.email = text.requiredEmail;
    } else if (!emailPattern.test(email.trim())) {
      nextErrors.email = text.invalidEmail;
    }

    if (!topic.trim()) {
      nextErrors.topic = text.requiredTopic;
    }

    if (!message.trim()) {
      nextErrors.message = text.requiredMessage;
    } else if (message.trim().length < 10) {
      nextErrors.message = text.shortMessage;
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("idle");
    setStatusMessage(null);

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (!endpoint) {
      setErrors((prev) => ({ ...prev, form: text.endpointMissing }));
      setStatus("error");
      setStatusMessage(text.error);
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
          topic: topic.trim(),
          message: message.trim()
        })
      });

      if (!response.ok) {
        setStatus("error");
        setStatusMessage(text.error);
        return;
      }

      setStatus("success");
      setStatusMessage(text.success);
      setName("");
      setEmail("");
      setTopic("");
      setMessage("");
      setErrors({});
    } catch {
      setStatus("error");
      setStatusMessage(text.error);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 lg:space-y-10">
      <section className="overflow-hidden rounded-3xl bg-white px-6 py-10 shadow-sm ring-1 ring-emerald-100 sm:px-8 lg:px-10">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
          <MessageSquareText className="h-3.5 w-3.5" />
          {locale === "en" ? "Support" : "მხარდაჭერა"}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {text.heroTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">{text.heroSubtitle}</p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-emerald-100 sm:p-6">
          <header className="mb-6">
            <h2 className="text-xl font-semibold text-slate-900">{text.formTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">{text.formSubtitle}</p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label htmlFor="contact-name" className="text-sm font-medium text-slate-700">
                  {text.name}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                  className="mt-1 w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-slate-900 ring-1 ring-emerald-200 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-400"
                />
                {errors.name ? (
                  <p id="contact-name-error" className="mt-1 text-xs text-rose-600">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-1">
                <label htmlFor="contact-email" className="text-sm font-medium text-slate-700">
                  {text.email}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                  className="mt-1 w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-slate-900 ring-1 ring-emerald-200 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-400"
                />
                {errors.email ? (
                  <p id="contact-email-error" className="mt-1 text-xs text-rose-600">
                    {errors.email}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label htmlFor="contact-topic" className="text-sm font-medium text-slate-700">
                {text.topic}
              </label>
              <select
                id="contact-topic"
                name="topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                aria-invalid={Boolean(errors.topic)}
                aria-describedby={errors.topic ? "contact-topic-error" : undefined}
                className="mt-1 w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-slate-900 ring-1 ring-emerald-200 outline-none transition focus:ring-2 focus:ring-emerald-400"
              >
                <option value="">{text.selectTopic}</option>
                {text.topics.map((topicOption) => (
                  <option key={topicOption} value={topicOption}>
                    {topicOption}
                  </option>
                ))}
              </select>
              {errors.topic ? (
                <p id="contact-topic-error" className="mt-1 text-xs text-rose-600">
                  {errors.topic}
                </p>
              ) : null}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="contact-message" className="text-sm font-medium text-slate-700">
                  {text.message}
                </label>
                <span className="text-xs text-slate-400">{text.messageHint}</span>
              </div>
              <textarea
                id="contact-message"
                name="message"
                rows={6}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className="mt-1 w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-slate-900 ring-1 ring-emerald-200 outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-400"
              />
              {errors.message ? (
                <p id="contact-message-error" className="mt-1 text-xs text-rose-600">
                  {errors.message}
                </p>
              ) : null}
            </div>

            {statusMessage ? (
              <p
                className={`rounded-xl px-3 py-2 text-sm ${
                  status === "success"
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                }`}
                role={status === "success" ? "status" : "alert"}
              >
                {statusMessage}
              </p>
            ) : null}

            {errors.form ? <p className="text-xs text-rose-600">{errors.form}</p> : null}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={pending || !isFormValid}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-900/20 border-t-emerald-900"
                      aria-hidden="true"
                    />
                    {text.sending}
                  </>
                ) : (
                  text.submit
                )}
              </button>
            </div>
          </form>
        </article>

        <aside className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-emerald-100 sm:p-6">
          <h2 className="text-xl font-semibold text-slate-900">{text.officeTitle}</h2>

          <div className="mt-5 space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium text-slate-900">{text.officeTitle}</p>
                <p>{text.officeAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium text-slate-900">{text.phoneLabel}</p>
                <a href="tel:+995599000000" className="hover:text-emerald-700">
                  +995 599 00 00 00
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <Mail className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium text-slate-900">{text.emailLabel}</p>
                <a href="mailto:info@kotejebi.ge" className="hover:text-emerald-700">
                  info@kotejebi.ge
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <Clock3 className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium text-slate-900">{text.hoursLabel}</p>
                <p>{text.hoursValue}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-emerald-100 pt-5">
            <p className="mb-3 text-sm font-medium text-slate-900">{text.socialsTitle}</p>
            <div className="flex flex-wrap gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 ring-1 ring-emerald-200 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-300"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </aside>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold text-slate-900">{text.mapTitle}</h2>
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-emerald-100">
          <iframe
            src="https://www.google.com/maps?q=Akhmeteli+Theatre,+Tbilisi&output=embed"
            title={text.mapFrameTitle}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[320px] w-full md:h-[420px]"
          />
        </div>
      </section>
    </div>
  );
}
