"use client";

import Link from "next/link";
import { SITE_CONTACT } from "@/lib/site-data";

export function SiteFooter() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="bg-carbon text-inverse">
      <div className="editorial-container pt-16 pb-8 md:pt-24 md:pb-10">
        <div className="grid grid-cols-1 gap-12 border-b border-divider-dark pb-14 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-lime">
              07 / Start a Conversation
            </p>
            <h2 className="mt-4 max-w-xl text-4xl font-medium leading-[1.04] tracking-[-0.035em] text-inverse md:text-6xl">
              Have a project in mind
              <span className="text-lime">.</span>
            </h2>
            <a
              href={`mailto:${SITE_CONTACT.email}`}
              className="editorial-link mt-6 text-lg text-inverse/85 hover:text-lime md:text-2xl"
            >
              {SITE_CONTACT.email} <span className="editorial-arrow text-lime">↗</span>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">
                Navigate
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-inverse/80">
                <li><Link href="/portfolio" className="hover:text-lime">Work</Link></li>
                <li><Link href="/services" className="hover:text-lime">Services</Link></li>
                <li><Link href="/studio" className="hover:text-lime">Studio</Link></li>
                <li><Link href="/contact" className="hover:text-lime">Contact</Link></li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">
                Connect
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-inverse/80">
                <li><a href={SITE_CONTACT.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-lime">Instagram ↗</a></li>
                <li><a href={SITE_CONTACT.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-lime">LinkedIn ↗</a></li>
                <li><a href={SITE_CONTACT.githubUrl} target="_blank" rel="noreferrer" className="hover:text-lime">GitHub ↗</a></li>
                <li><a href={SITE_CONTACT.whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-lime">WhatsApp ↗</a></li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">
                Platform
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-inverse/80">
                <li><Link href="/sign-in" className="hover:text-lime">Portal Login ↗</Link></li>
                <li><Link href="/feedback" className="hover:text-lime">Leave Feedback</Link></li>
                <li><Link href="/privacy" className="hover:text-lime">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-6 font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/55">
          <span>© {new Date().getFullYear()} VMAKITEC — {SITE_CONTACT.location}</span>
          <button type="button" onClick={scrollToTop} className="hover:text-lime">
            Back to top ↑
          </button>
        </div>

        {/* Oversized off-white VMAKITEC wordmark with small lime square accent */}
        <div className="select-none overflow-hidden pt-4">
          <p
            className="flex items-baseline justify-between font-medium leading-[0.82] tracking-[-0.06em] text-inverse/95"
            style={{ fontSize: "clamp(3.2rem, 17vw, 15.5rem)" }}
          >
            <span>VMAKITEC</span>
            <span
              aria-hidden="true"
              className="ml-2 inline-block shrink-0 bg-lime"
              style={{ width: "clamp(10px, 2vw, 28px)", height: "clamp(10px, 2vw, 28px)" }}
            />
          </p>
        </div>
      </div>
    </footer>
  );
}
