import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionTransition } from "@/components/SectionTransition";
import { SelectedWorkSection } from "@/components/SelectedWorkSection";
import { getPublicProjects } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Portfolio & Selected Work",
  description: "Explore websites, digital platforms, and interactive 3D experiences created by VMAKITEC.",
};

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const projects = await getPublicProjects();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main>
        <section className="editorial-container pt-14 pb-16 md:pt-20 md:pb-24">
          <p className="editorial-label text-forest">PORTFOLIO / ARCHIVE</p>
          <h1 className="editorial-hero-title mt-6 max-w-[14ch]">
            Selected work<span className="text-lime">.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-secondary">
            Public case studies across web platforms, digital products, and interactive 3D architectural visualization.
          </p>
        </section>

        <SectionTransition position="top" fromColor="#F8F8F3" toColor="#0B0D0C" />
        <SelectedWorkSection projects={projects} label="ALL PUBLISHED PROJECTS" dark />
      </main>
      <SiteFooter />
    </div>
  );
}
