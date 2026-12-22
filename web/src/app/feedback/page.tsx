"use client";

import { useState, type FormEvent } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function FeedbackPage() {
  const [clientName, setClientName] = useState("");
  const [role, setRole] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [feedback, setFeedback] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; message: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, role, companyName, projectName, feedback, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", message: data.error || "Could not submit feedback." });
      } else {
        setStatus({
          type: "ok",
          message: "Thank you. Your feedback has been submitted for manager review.",
        });
        setClientName("");
        setRole("");
        setCompanyName("");
        setProjectName("");
        setFeedback("");
      }
    } catch {
      setStatus({ type: "err", message: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full border-b border-divider bg-transparent py-3 text-[15px] text-ink placeholder:text-secondary/60 focus:border-ink focus:outline-none";
  const labelClass =
    "block font-mono text-[11px] uppercase tracking-[0.08em] text-secondary";

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main className="editorial-container pt-14 pb-24 md:pt-20 md:pb-32">
        <p className="editorial-label">CLIENT WORDS / FEEDBACK</p>
        <h1 className="editorial-hero-title mt-6 max-w-[14ch]">
          Share your experience<span className="text-orange">.</span>
        </h1>
        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-secondary">
          Submitted feedback is reviewed by our studio manager before appearing on the public website.
        </p>

        <form onSubmit={handleSubmit} className="mt-12 max-w-2xl space-y-8 border-t border-divider pt-10">
          <div className="hidden" aria-hidden="true">
            <input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          {status && (
            <div className={`border p-4 text-sm ${status.type === "ok" ? "border-ink bg-warm-grey text-ink" : "border-orange-accessible text-orange-accessible"}`}>
              {status.message}
            </div>
          )}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <label htmlFor="fb-name" className={labelClass}>Your Name *</label>
              <input id="fb-name" required value={clientName} onChange={(e) => setClientName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="fb-role" className={labelClass}>Role / Position</label>
              <input id="fb-role" value={role} onChange={(e) => setRole(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="fb-company" className={labelClass}>Company</label>
              <input id="fb-company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="fb-project" className={labelClass}>Project Name</label>
              <input id="fb-project" value={projectName} onChange={(e) => setProjectName(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label htmlFor="fb-text" className={labelClass}>Feedback *</label>
            <textarea id="fb-text" required rows={5} value={feedback} onChange={(e) => setFeedback(e.target.value)} className={inputClass} />
          </div>
          <button type="submit" disabled={submitting} className="btn-accent disabled:opacity-60">
            {submitting ? "Submitting..." : "Submit Feedback"} {!submitting && <span aria-hidden="true">↗</span>}
          </button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}
