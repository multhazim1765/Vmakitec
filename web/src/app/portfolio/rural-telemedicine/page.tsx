import type { Metadata } from "next";
import Link from "next/link";
import { coverImageProps } from "@/lib/cover-images";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionTransition } from "@/components/SectionTransition";
import { TelemedicineCaseStudy } from "@/components/telemedicine/TelemedicineCaseStudy";

export const metadata: Metadata = {
  title: "Rural Offline Telemedicine",
  description:
    "In development — Offline-first healthcare workflow connecting patient app triage, SMS booking, doctor review, pharmacy availability, and clinic administration.",
};

export default function RuralTelemedicinePage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />

      <main>
        {/* Editorial Hero */}
        <section className="bg-paper pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="editorial-container">
            <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/portfolio" className="hover:text-ink">Work</Link>
              <span className="mx-2">/</span>
              <span className="text-forest">Rural Offline Telemedicine</span>
            </nav>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
                Healthcare · Applications
              </span>
              <span className="rounded-[4px] border border-forest/40 bg-paper-secondary px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-forest">
                In development
              </span>
            </div>

            <h1 className="mt-4 max-w-[16ch] text-4xl font-medium leading-[0.96] tracking-[-0.04em] text-ink sm:text-6xl lg:text-7xl">
              One clinic queue. Two ways to reach it<span className="text-lime">.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-secondary">
              A patient with a smartphone can enter symptoms, find a doctor and choose an
              appointment slot. Someone with a basic phone can request a slot by text. Both routes
              lead to the clinic’s appointment queue. After the consultation, the doctor can share
              a prescription with the patient and a selected pharmacy.
            </p>

            {/* Preview visual */}
            <figure className="mt-12">
              <div className="overflow-hidden rounded-[8px] border border-divider-light bg-paper-secondary">
                <img
                  {...coverImageProps("/projects/rural-telemedicine/cover.jpg", "90vw")}
                  alt="Rural Offline Telemedicine conceptual illustration showing keypad phone SMS booking, clinic token queue, and pharmacy availability confirmation"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                Sample workflow · Fictional demonstration data · Not a live healthcare service
              </figcaption>
            </figure>

            {/* Problem & Design Decision */}
            <div className="mt-14 grid grid-cols-1 gap-8 border-t border-divider-light pt-10 md:grid-cols-2">
              <div>
                <p className="editorial-label text-forest">THE PROBLEM</p>
                <p className="mt-3 text-[16px] leading-relaxed text-secondary">
                  Booking a visit can be difficult when mobile data drops or a patient only has a
                  basic phone. A second question comes after the appointment. Does the pharmacy
                  have the prescribed medicines? This project brings those two moments into one
                  workflow.
                </p>
              </div>
              <div>
                <p className="editorial-label text-forest">DESIGN DECISION</p>
                <p className="mt-3 text-[16px] leading-relaxed text-secondary">
                  Booking by SMS and checking symptoms are separate tasks. A booking message
                  supplies a doctor code. It does not tell the doctor how the patient feels. The
                  doctor’s view should make that distinction obvious.
                </p>
              </div>
            </div>

            {/* Development Note */}
            <div className="mt-10 rounded-[6px] border border-divider-light bg-paper-secondary p-5 text-sm leading-relaxed text-secondary">
              <strong className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
                Development note ·{" "}
              </strong>
              This project is in development. The walkthrough uses fictional records. Triage and
              decision support are prototypes for review. This page does not provide medical advice
              or accept appointments.
            </div>
          </div>
        </section>

        <SectionTransition position="top" fromColor="#F8F8F3" toColor="#0B0D0C" />

        <TelemedicineCaseStudy />
      </main>

      <SiteFooter />
    </div>
  );
}
