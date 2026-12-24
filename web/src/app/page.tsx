import "@/components/vma-showcase/showcase.css";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroSection } from "@/components/hero/HeroSection";
import { SectionTransition } from "@/components/SectionTransition";
import { SelectedWorkSection } from "@/components/SelectedWorkSection";
import { ServicesAccordion } from "@/components/ServicesAccordion";
import { ProcessSection } from "@/components/ProcessSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactForm } from "@/components/ContactForm";
import {
  getProjectCards,
  getPublicServices,
  getPublicTestimonials,
} from "@/lib/queries";
import { SITE_CONTACT, TECH_STACK_CATEGORIES } from "@/lib/site-data";

export const revalidate = 60;

export default async function HomePage() {
  const [projects, services, testimonials] = await Promise.all([
    getProjectCards(),
    getPublicServices(),
    getPublicTestimonials(),
  ]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />

      <main>
        {/* ═══════════ HERO — Editorial Two-Column Showcase ═══════════ */}
        <HeroSection />

        {/* ═══════════ CURVED ENTRANCE: PAPER → CARBON (Ref 4) ═══════════ */}
        <SectionTransition position="top" fromColor="#F8F8F3" toColor="#0B0D0C" />

        {/* ═══════════ 01 / FEATURED WORK — Deep Carbon ═══════════ */}
        <SelectedWorkSection projects={projects} dark />

        {/* ═══════════ CURVED EXIT: CARBON → PAPER (Ref 3) ═══════════ */}
        <SectionTransition position="bottom" fromColor="#0B0D0C" toColor="#F8F8F3" />

        {/* ═══════════ 02 / SERVICES — Warm Ivory Paper ═══════════ */}
        <ServicesAccordion services={services} />

        {/* ═══════════ 03 / THE STUDIO (Archived — preserved in /studio) ═══════════ */}

        {/* ═══════════ CURVED ENTRANCE: PAPER → GRAPHITE (Ref 4) ═══════════ */}
        <SectionTransition position="top" fromColor="#F8F8F3" toColor="#171A18" />

        {/* ═══════════ 03 / DEVELOPMENT PROCESS — Deep Charcoal ═══════════ */}
        <ProcessSection />

        {/* ═══════════ CURVED EXIT: GRAPHITE → PAPER (Ref 3) ═══════════ */}
        <SectionTransition position="bottom" fromColor="#171A18" toColor="#F8F8F3" />

        {/* ═══════════ 04 / TECHNOLOGY STACK — Ivory Paper ═══════════ */}
        <section id="technology" className="editorial-section bg-paper text-ink">
          <div className="editorial-container">
            <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
              <div>
                <p className="editorial-label text-forest">04 / TECHNOLOGY</p>
                <h2 className="editorial-section-title mt-3 text-ink">
                  Tools we build with<span className="text-forest">.</span>
                </h2>
              </div>
              <p className="max-w-md text-[17px] leading-relaxed text-secondary">
                Verified languages, frameworks, data tools, and cloud platforms used across our active work.
              </p>
            </div>

            <div className="grid grid-cols-1 divide-y divide-divider-light border-y border-divider-light md:grid-cols-2 md:divide-y-0">
              {TECH_STACK_CATEGORIES.map((group, idx) => (
                <div
                  key={group.category}
                  className={`flex flex-col gap-3 py-6 transition-colors hover:bg-paper-secondary/60 md:py-7 ${
                    idx % 2 === 0 ? "md:pr-10" : "md:border-l md:border-divider-light md:pl-10"
                  } ${idx >= 2 ? "md:border-t md:border-divider-light" : ""}`}
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
                    {String(idx + 1).padStart(2, "0")} / {group.category}
                  </p>
                  <p className="text-[17px] font-medium leading-relaxed tracking-[-0.01em] text-ink">
                    {group.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════ 05 / TESTIMONIALS — Light Sage (Hidden when empty) ═══════════ */}
        <TestimonialsSection testimonials={testimonials} />

        {/* ═══════════ CURVED ENTRANCE: PAPER → CARBON (Ref 4) ═══════════ */}
        <SectionTransition
          position="top"
          fromColor={testimonials.length > 0 ? "#EFF3E9" : "#F8F8F3"}
          toColor="#0B0D0C"
        />

        {/* ═══════════ 06 / CONTACT — Deep Carbon ═══════════ */}
        <section id="contact" className="editorial-section bg-carbon-ambient text-inverse">
          <div className="editorial-container grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="editorial-label text-lime">06 / CONTACT</p>
              <h2 className="editorial-section-title mt-3 text-inverse">
                Let&apos;s build
                <br />
                something together<span className="text-lime">.</span>
              </h2>
              <p className="mt-5 max-w-md text-[17px] leading-relaxed text-inverse/65">
                Share your requirements and our Chennai team will respond with next steps and a clear estimate.
              </p>

              <div className="mt-10 space-y-5 border-t border-divider-dark pt-8 text-sm">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">Email</p>
                  <a href={`mailto:${SITE_CONTACT.email}`} className="mt-1 block text-lg text-inverse hover:text-lime">
                    {SITE_CONTACT.email}
                  </a>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">Phone</p>
                  {SITE_CONTACT.phones.map((phone) => (
                    <a key={phone} href={`tel:${phone.replace(/\s+/g, "")}`} className="mt-1 block text-lg text-inverse hover:text-lime">
                      {phone}
                    </a>
                  ))}
                </div>
                <div className="flex flex-wrap gap-5 pt-2 font-mono text-xs text-inverse/70">
                  <a href={SITE_CONTACT.whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-lime">WhatsApp ↗</a>
                  <a href={SITE_CONTACT.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-lime">Instagram ↗</a>
                  <a href={SITE_CONTACT.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-lime">LinkedIn ↗</a>
                  <a href={SITE_CONTACT.githubUrl} target="_blank" rel="noreferrer" className="hover:text-lime">GitHub ↗</a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm dark />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
