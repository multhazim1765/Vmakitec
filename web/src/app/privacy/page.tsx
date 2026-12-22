import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_CONTACT } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How VMAKITEC collects, uses, and protects project enquiry and portal data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main className="editorial-container pt-14 pb-24 md:pt-20 md:pb-32">
        <p className="editorial-label">LEGAL / PRIVACY</p>
        <h1 className="editorial-hero-title mt-6 max-w-[14ch]">
          Privacy policy<span className="text-orange">.</span>
        </h1>
        <div className="mt-12 max-w-3xl divide-y divide-divider border-y border-divider text-[16px] leading-relaxed text-secondary">
          <div className="py-8">
            <h2 className="text-lg font-medium text-ink">1. Information We Collect</h2>
            <p className="mt-3">
              When you submit a project enquiry or feedback form, we collect the contact details and
              project description you voluntarily provide (name, email, phone number, company name,
              requested service, budget, and message).
            </p>
          </div>
          <div className="py-8">
            <h2 className="text-lg font-medium text-ink">2. How We Use Information</h2>
            <p className="mt-3">
              We use submitted information strictly to respond to enquiries, scope projects, deliver
              authorized client portal access, and publish testimonials only after explicit approval.
            </p>
          </div>
          <div className="py-8">
            <h2 className="text-lg font-medium text-ink">3. Data Access &amp; Security</h2>
            <p className="mt-3">
              Private portal access is protected by database-backed sessions and role-based access
              controls. Clients can only view records associated with their own account.
            </p>
          </div>
          <div className="py-8">
            <h2 className="text-lg font-medium text-ink">4. Contact</h2>
            <p className="mt-3">
              For privacy or data removal requests, email{" "}
              <a href={`mailto:${SITE_CONTACT.email}`} className="text-ink underline">
                {SITE_CONTACT.email}
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
