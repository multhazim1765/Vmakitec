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
  const [success, setSuccess] = useState<string | null>(null);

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

      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error || "Please check the form fields and try again.");
        return;
      }

      setSuccess(
        data.message ||
          "Thank you. Your project enquiry has been received and our team will respond shortly."
      );
      setName("");
      setEmail("");
      setPhone("");
      setCompanyName("");
      setBudget("");
      setDescription("");
    } catch {
      setError("Network error while submitting your enquiry. Please try again.");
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
          <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${dark ? "text-lime" : "text-forest"}`}>
            Enquiry received
          </p>
          <p className="mt-2">{success}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className={`rounded-[6px] border p-4 text-sm ${
            dark ? "border-lime/70 bg-graphite text-lime" : "border-forest bg-paper-secondary text-forest"
          }`}
        >
          {error}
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
