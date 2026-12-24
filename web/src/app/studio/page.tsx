import "@/components/innovation-roadmap/roadmap.css";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StudioSpotlight } from "@/components/StudioSpotlight";
import { SITE_CONTACT, TECH_STACK_CATEGORIES } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Studio & Innovation",
  description:
    "Explore VMAKITEC's engineering focus across healthcare, construction, architecture, water operations, business automation, and wearables.",
};

export default function StudioPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main>
        <section className="editorial-container pt-14 pb-16 md:pt-20 md:pb-24">
          <p className="editorial-label text-forest">03 / THE STUDIO</p>
          <h1 className="editorial-hero-title mt-6 max-w-[14ch]">
            A small team. Big capabilities<span className="text-lime">.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-secondary">
            {SITE_CONTACT.fullName} is based in {SITE_CONTACT.location}, uniting software
            engineering, mobile apps, AI systems, data analytics, and UI/UX design.
          </p>
        </section>

        {/* Reversible slot: STUDIO_VIEW = 'roadmap' (default) | 'team' (archived) */}
        <div id="people">
          <StudioSpotlight contactHref="/contact" />
        </div>

        <section className="editorial-section border-t border-divider-light bg-paper">
          <div className="editorial-container">
            <p className="editorial-label mb-8 text-forest">TECHNICAL STACK</p>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {TECH_STACK_CATEGORIES.map((group) => (
                <div key={group.category} className="border-t border-divider-light pt-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
                    {group.category}
                  </h3>
                  <ul className="mt-3 space-y-1.5 text-sm text-ink">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-16 border-t border-divider-light pt-10">
              <Link href="/contact" className="btn-lime">
                Work with our team <span className="editorial-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
