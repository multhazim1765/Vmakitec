"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionTransition } from "@/components/SectionTransition";
import { TelemedicineWorkflow } from "./TelemedicineWorkflow";
import { TelemedicineRoles } from "./TelemedicineRoles";
import { TelemedicineTriage } from "./TelemedicineTriage";

export function TelemedicineCaseStudy() {
  // Preserve selected booking route when switching between workflow and role tabs
  const [route, setRoute] = useState<"app" | "sms">("app");

  return (
    <>
      {/* 01: Interactive Branching Workflow */}
      <TelemedicineWorkflow route={route} onRouteChange={setRoute} />

      <SectionTransition position="bottom" fromColor="#0B0D0C" toColor="#F8F8F3" />

      {/* 02: Four Role-Based Views */}
      <TelemedicineRoles route={route} />

      {/* 03: Triage & Decision Support Prototype */}
      <TelemedicineTriage />

      {/* 04: Connectivity Honesty Table */}
      <section className="border-t border-divider-light bg-paper py-16 text-ink md:py-24">
        <div className="editorial-container">
          <p className="editorial-label text-forest">OFFLINE-FIRST REALITY</p>
          <h2 className="editorial-section-title mt-3 text-ink">
            What works when the connection drops<span className="text-forest">?</span>
          </h2>

          <div className="mt-10 overflow-x-auto border-y border-divider-light">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-divider-light font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
                <tr>
                  <th className="py-4 pr-6 font-medium">Situation</th>
                  <th className="py-4 font-medium">What the prototype supports</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider-light">
                <tr>
                  <td className="py-5 pr-6 font-medium text-ink">
                    A previously loaded web app loses internet
                  </td>
                  <td className="py-5 text-secondary">
                    The app can use local symptom rules and previously cached resources. Access
                    depends on what is already stored on that device.
                  </td>
                </tr>
                <tr>
                  <td className="py-5 pr-6 font-medium text-ink">
                    A basic phone has SMS coverage but no mobile data
                  </td>
                  <td className="py-5 text-secondary">
                    The patient can text a doctor code. The SMS gateway and clinic backend still
                    need to be available.
                  </td>
                </tr>
                <tr>
                  <td className="py-5 pr-6 font-medium text-ink">Connectivity returns</td>
                  <td className="py-5 text-secondary">
                    The project includes local persistence and a queue processor that retries
                    queued work. Reconciliation and end-to-end sync still need verification for
                    each action.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <SectionTransition position="top" fromColor="#F8F8F3" toColor="#0B0D0C" />

      {/* 05: Engineering Notes & What We're Validating Next */}
      <section className="bg-carbon-ambient py-16 text-inverse md:py-24">
        <div className="editorial-container space-y-14">
          <div>
            <p className="editorial-label text-lime">ENGINEERING NOTES</p>
            <h2 className="editorial-section-title mt-3 text-inverse">
              Reference architecture<span className="text-lime">.</span>
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Interface", text: "React 18, TypeScript, Vite, Tailwind CSS, Material UI, and React Router." },
                { label: "Data & Roles", text: "Firebase Authentication and Cloud Firestore with separate routes for patients, doctors, pharmacies, and administrators." },
                { label: "Connectivity", text: "Service worker, Firestore persistent local cache, and IndexedDB queue infrastructure." },
                { label: "Server Workflows", text: "Firebase Cloud Functions for inbound SMS processing, confirmations, prescription messages, pharmacy updates, and health-camp alerts." },
                { label: "Decision Support", text: "Local TypeScript rules and optional online model integration (not marketed as a verified live service)." },
              ].map((item) => (
                <div key={item.label} className="rounded-[6px] border border-divider-dark bg-graphite p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
                    {item.label}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-inverse/75">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-divider-dark pt-12">
            <p className="editorial-label text-lime">PROJECT STATUS · IN DEVELOPMENT</p>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-inverse md:text-4xl">
              What we&apos;re validating next<span className="text-lime">.</span>
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-3 text-[15px] text-inverse/75 sm:grid-cols-2 lg:grid-cols-3">
              {[
                "Clinical review of triage rules",
                "Reconnection & sync conflict behavior",
                "Simultaneous booking request handling",
                "SMS gateway failure & retry behavior",
                "Role-based access controls",
                "Low-bandwidth usability on older phones",
              ].map((goal) => (
                <li key={goal} className="flex items-baseline gap-2.5">
                  <span className="h-2 w-2 shrink-0 border border-lime" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-6 border-t border-divider-dark pt-12 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/55">
                Start a Conversation
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-inverse md:text-5xl">
                Discuss a similar project<span className="text-lime">.</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/contact" className="btn-lime">
                Discuss a similar project <span className="editorial-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link href="/portfolio" className="btn-outline-dark">
                ← Back to Work
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
