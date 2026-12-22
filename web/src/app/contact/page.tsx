import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactForm } from "@/components/ContactForm";
import { SITE_CONTACT } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Contact & Request a Quote",
  description: "Start a project with VMAKITEC in Chennai. Websites, mobile apps, AI solutions, analytics, and 3D visualization.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;

  return (
    <div className="min-h-screen bg-carbon-ambient text-inverse">
      <SiteHeader />
      <main className="editorial-container pt-14 pb-20 md:pt-20 md:pb-28">
        <p className="editorial-label text-lime">07 / CONTACT</p>
        <h1 className="mt-6 max-w-[14ch] text-5xl font-medium leading-[0.96] tracking-[-0.04em] text-inverse sm:text-6xl lg:text-8xl">
          Let&apos;s build something together<span className="text-lime">.</span>
        </h1>

        <div className="mt-14 grid grid-cols-1 gap-14 border-t border-divider-dark pt-12 lg:grid-cols-12">
          <aside className="space-y-8 lg:col-span-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">Email</p>
              <a href={`mailto:${SITE_CONTACT.email}`} className="editorial-link mt-2 text-lg text-inverse hover:text-lime">
                {SITE_CONTACT.email} ↗
              </a>
            </div>
            <div className="border-t border-divider-dark pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">Phone</p>
              <div className="mt-2 space-y-1">
                {SITE_CONTACT.phones.map((phone) => (
                  <a key={phone} href={`tel:${phone.replace(/\s+/g, "")}`} className="block text-lg text-inverse hover:text-lime">
                    {phone}
                  </a>
                ))}
              </div>
            </div>
            <div className="border-t border-divider-dark pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">Location</p>
              <p className="mt-2 text-base text-inverse/80">{SITE_CONTACT.location}</p>
            </div>
            <div className="border-t border-divider-dark pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">Social</p>
              <ul className="mt-3 space-y-2 text-sm text-inverse/80">
                <li><a href={SITE_CONTACT.whatsappUrl} target="_blank" rel="noreferrer" className="hover:text-lime">WhatsApp ↗</a></li>
                <li><a href={SITE_CONTACT.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-lime">Instagram ↗</a></li>
                <li><a href={SITE_CONTACT.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-lime">LinkedIn ↗</a></li>
                <li><a href={SITE_CONTACT.githubUrl} target="_blank" rel="noreferrer" className="hover:text-lime">GitHub ↗</a></li>
              </ul>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <ContactForm initialServiceSlug={service} dark />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
