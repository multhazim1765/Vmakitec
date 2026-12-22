import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionTransition } from "@/components/SectionTransition";
import { ServicesPricing } from "@/components/services-pricing/ServicesPricing";
import { ProcessSection } from "@/components/ProcessSection";

export const metadata: Metadata = {
  title: "Services & Pricing",
  description:
    "Explore 11 service categories and 33 customizable packages in INR across websites, e-commerce, mobile apps, web apps, AI, automation, data analytics, UI/UX, 3D archviz, branding, and maintenance.",
};

const VERIFIED_PRICING_CONTACTS = {
  whatsapp: "919600244885",
  email: "vmakitec@gmail.com",
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main>
        <section className="editorial-container pt-14 pb-12 md:pt-20 md:pb-16">
          <p className="editorial-label text-forest">SERVICES / CAPABILITIES</p>
          <h1 className="editorial-hero-title mt-6 max-w-[14ch]">
            Built around your business<span className="text-lime">.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-secondary">
            Transparent starting rates in INR across 11 service categories. Customize any package
            or build a tailored brief before you request a written quote.
          </p>
        </section>

        <SectionTransition position="top" fromColor="#F8F8F3" toColor="#0B0D0C" />
        <ServicesPricing contacts={VERIFIED_PRICING_CONTACTS} />
        <SectionTransition position="bottom" fromColor="#0B0D0C" toColor="#171A18" />
        <ProcessSection />
        <SectionTransition position="bottom" fromColor="#171A18" toColor="#0B0D0C" />
      </main>
      <SiteFooter />
    </div>
  );
}
