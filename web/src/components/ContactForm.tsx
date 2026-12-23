"use client";

import { useEffect, useState, type FormEvent } from "react";
import { VERIFIED_SERVICES } from "@/lib/site-data";

interface ContactFormProps {
  initialServiceSlug?: string;
  dark?: boolean;
}

export function ContactForm({ initialServiceSlug, dark = false }: ContactFormProps) {
  const matchedService = VERIFIED_SERVICES.find(
    (s) =>
      s.slug === initialServiceSlug ||
      s.title.toLowerCase() === (initialServiceSlug || "").toLowerCase()
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [service, setService] = useState(matchedService?.title || "");
  const [budget, setBudget] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [success, setSuccess] = useState<{
    message: string;
    reference?: string;
    mailUnconfirmed?: boolean;
  } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (matchedService) {
      setService(matchedService.title);
    }
  }, [matchedService]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setFieldErrors({});
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          companyName,
          service,
          budget,
          description,
          website,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!data || typeof data !== "object" || Array.isArray(data) || (res.ok && data.ok !== true)) {
        setError(`We couldn't confirm your enquiry (HTTP ${res.status}). Please contact us before resubmitting.`);
        return;
      }
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(res.status < 500 && typeof data.error === "string"
          ? data.error
          : "We couldn't confirm your enquiry. Please contact us directly or try again later.");
        return;
      }

      const refCode = typeof data.reference === "string" ? data.reference : undefined;
      const customerStatus = data.mailStatus?.customer;
      setSuccess({
        message:
          data.message ||
          (refCode
            ? `Thanks, we’ve received your enquiry. Your reference is ${refCode}.`
            : "Thanks, we’ve received your enquiry."),
        reference: refCode,
        mailUnconfirmed: customerStatus !== "smtp_accepted",
      });
      setCopiedRef(false);
      setName("");
      setEmail("");
      setPhone("");
      setCompanyName("");
      setBudget("");
      setDescription("");
    } catch {
      setError("We lost the connection before confirming your enquiry. Please contact us before resubmitting.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = dark
    ? "mt-1.5 w-full rounded-[6px] border border-divider-dark bg-graphite px-4 py-3 text-[15px] text-inverse placeholder:text-inverse/40 focus:border-lime focus:outline-none transition-colors"
    : "mt-1.5 w-full rounded-[6px] border border-divider-light bg-white px-4 py-3 text-[15px] text-ink placeholder:text-secondary/60 focus:border-forest focus:outline-none transition-colors";
  const labelClass = dark
    ? "block font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/65"
    : "block font-mono text-[11px] uppercase tracking-[0.08em] text-secondary";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {success && (
        <div
          role="status"
          className={`rounded-[6px] border p-5 text-sm leading-relaxed ${
            dark
              ? "border-lime bg-dark-surface text-inverse"
              : "border-forest bg-paper-secondary text-ink"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${dark ? "text-lime" : "text-forest"}`}>
              Enquiry received
            </p>
            {success.reference && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(success.reference!);
                    setCopiedRef(true);
                  } catch {
                    setCopiedRef(false);
                  }
                }}
                className={`rounded-[4px] border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                  dark
                    ? "border-lime/50 text-lime hover:bg-lime hover:text-carbon"
                    : "border-forest/40 text-forest hover:bg-forest hover:text-white"
                }`}
              >
                {copiedRef ? "Copied" : `Copy ${success.reference}`}
              </button>
            )}
          </div>
          <p className="mt-2">{success.message}</p>
          <p className={`mt-2 text-xs ${dark ? "text-inverse/65" : "text-secondary"}`}>
            {success.mailUnconfirmed
              ? "Please keep your reference. We couldn’t confirm that a receipt was sent."
              : "Our team will review your enquiry and respond manually."}
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className={`rounded-[6px] border p-4 text-sm ${
            dark ? "border-lime/70 bg-graphite text-lime" : "border-forest bg-paper-secondary text-forest"
          }`}
        >
          <p>{error}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/919600244885?text=${encodeURIComponent(
                `Hi VMAKITEC, I'd like to discuss a ${service || "project"}${name ? ` (Name: ${name})` : ""}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.05em] transition-colors ${
                dark
                  ? "border-lime text-lime hover:bg-lime hover:text-carbon"
                  : "border-forest text-forest hover:bg-forest hover:text-white"
              }`}
            >
              Contact via WhatsApp ↗
            </a>
            <a
              href={`mailto:vmakitec@gmail.com?subject=${encodeURIComponent(
                `Project enquiry — ${service || "VMAKITEC"}`
              )}`}
              className={`rounded-[4px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.05em] transition-colors ${
                dark
                  ? "border-inverse/40 text-inverse hover:border-lime hover:text-lime"
                  : "border-divider-light text-ink hover:border-forest hover:text-forest"
              }`}
            >
              Email VMAKITEC ↗
            </a>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelClass}>
            Full Name *
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
          {fieldErrors.name?.[0] && (
            <p className={`mt-1.5 text-xs ${dark ? "text-lime" : "text-forest"}`}>{fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className={labelClass}>
            Email Address *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
          {fieldErrors.email?.[0] && (
            <p className={`mt-1.5 text-xs ${dark ? "text-lime" : "text-forest"}`}>{fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-phone" className={labelClass}>
            Phone Number *
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 XXXXXXXXXX"
            className={inputClass}
          />
          {fieldErrors.phone?.[0] && (
            <p className={`mt-1.5 text-xs ${dark ? "text-lime" : "text-forest"}`}>{fieldErrors.phone[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-company" className={labelClass}>
            Company Name
          </label>
          <input
            id="contact-company"
            name="companyName"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Optional"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="contact-service" className={labelClass}>
            Required Service *
          </label>
          <select
            id="contact-service"
            name="service"
            required
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={inputClass}
          >
            <option value="">Select a service</option>
            {VERIFIED_SERVICES.map((s) => (
              <option key={s.slug} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
          {fieldErrors.service?.[0] && (
            <p className={`mt-1.5 text-xs ${dark ? "text-lime" : "text-forest"}`}>{fieldErrors.service[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-budget" className={labelClass}>
            Estimated Budget
          </label>
          <input
            id="contact-budget"
            name="budget"
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g., ₹25,000 – ₹75,000"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-description" className={labelClass}>
          Project Description *
        </label>
        <textarea
          id="contact-description"
          name="description"
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell us about your project, goals, timeline, and any existing links..."
          className={inputClass}
        />
        {fieldErrors.description?.[0] && (
          <p className={`mt-1.5 text-xs ${dark ? "text-lime" : "text-forest"}`}>{fieldErrors.description[0]}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <p className={`font-mono text-[11px] uppercase tracking-[0.06em] ${dark ? "text-inverse/50" : "text-secondary"}`}>
          Typically responds within one business day
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="btn-lime disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Send Project Enquiry"}
          {!submitting && <span className="editorial-arrow" aria-hidden="true">↗</span>}
        </button>
      </div>
    </form>
  );
}
