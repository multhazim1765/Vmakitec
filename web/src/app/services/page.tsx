import "@/components/services-pricing/pricing.css";
import { cache } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionTransition } from "@/components/SectionTransition";
import { ServicesPricing } from "@/components/services-pricing/ServicesPricing";
import { ProcessSection } from "@/components/ProcessSection";
import {
  getServicePageContent,
  loadServicesCatalog,
  toLegacyCatalogShape,
} from "@/lib/services-db";

export const dynamic = "force-dynamic";

const getContent = cache(getServicePageContent);

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: content.seoTitle,
    description: content.seoDescription,
  };
}

const VERIFIED_PRICING_CONTACTS = {
  whatsapp: "919600244885",
  email: "vmakitec@gmail.com",
};

async function readPricing() {
  try {
    const items = await loadServicesCatalog({ includeAll: false });
    return {
      dbCatalog: items.length ? toLegacyCatalogShape(items) : undefined,
      dbUnavailable: false,
    };
  } catch {
    return { dbCatalog: undefined, dbUnavailable: true };
  }
}

export default async function ServicesPage() {
  const [pageContent, { dbCatalog, dbUnavailable }] = await Promise.all([
    getContent(),
    readPricing(),
  ]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main>
        <section className="editorial-container pt-14 pb-12 md:pt-20 md:pb-16">
          <p className="editorial-label text-forest">{pageContent.eyebrow}</p>
          <h1 className="editorial-hero-title mt-6 max-w-[14ch]">
            {pageContent.heroHeading}
            <span className="text-lime">.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-secondary">
            {pageContent.heroDescription}
          </p>
        </section>

        <SectionTransition position="top" fromColor="#F8F8F3" toColor="#0B0D0C" />
        {dbUnavailable ? (
          <section className="bg-carbon px-6 py-20 text-center text-inverse">
            <h2 className="font-display text-2xl font-semibold">
              Live pricing is temporarily unavailable
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-inverse/70">
              Please contact us directly for a written quotation and we will respond promptly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={`https://wa.me/${VERIFIED_PRICING_CONTACTS.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-lime"
              >
                Contact via WhatsApp ↗
              </a>
              <a
                href={`mailto:${VERIFIED_PRICING_CONTACTS.email}`}
                className="rounded-[6px] border border-inverse/30 px-5 py-3 text-sm font-medium text-inverse hover:border-lime hover:text-lime"
              >
                Email VMAKITEC ↗
              </a>
            </div>
          </section>
        ) : (
          <ServicesPricing
            contacts={VERIFIED_PRICING_CONTACTS}
            initialCatalog={dbCatalog || undefined}
          />
        )}
        <SectionTransition position="bottom" fromColor="#0B0D0C" toColor="#171A18" />
        <ProcessSection />
        <SectionTransition position="bottom" fromColor="#171A18" toColor="#0B0D0C" />
      </main>
      <SiteFooter />
    </div>
  );
}
