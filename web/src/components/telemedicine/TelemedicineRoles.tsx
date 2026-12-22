"use client";

import { useState } from "react";

type RoleKey = "patient" | "doctor" | "pharmacy" | "admin";
type PharmacyState = "available" | "unavailable";

interface TelemedicineRolesProps {
  route: "app" | "sms";
}

const ROLE_TABS: { key: RoleKey; label: string; heading: string; summary: string }[] = [
  {
    key: "patient",
    label: "Patient",
    heading: "Book a visit and follow what happens next.",
    summary:
      "District selector, symptom checklist and free-text entry (app route), triage summary, doctor suggestions with slots and consultation fee, prescription history, pharmacy availability, district health-camp alerts, and English/Tamil interface support.",
  },
  {
    key: "doctor",
    label: "Doctor",
    heading: "Review the queue, then make the clinical decision.",
    summary:
      "Appointments grouped by date and slot with a token selector. App visits display submitted symptoms and triage notes; SMS visits clearly show history still needs to be collected. Doctors record notes, review intervals, optional lab services, and manual prescriptions.",
  },
  {
    key: "pharmacy",
    label: "Pharmacy",
    heading: "Check stock and report availability.",
    summary:
      "Shows requests for the selected business date, reference ID, prescription summary, and medicine stock search with quantity/availability filters. Reporting availability does not imply dispensing, delivery, payment, or stock reservation.",
  },
  {
    key: "admin",
    label: "Administration",
    heading: "Keep clinics, routing and community services connected.",
    summary:
      "Organized into Directory (users, hospitals, doctors, patients, pharmacies), Booking operations (SMS booking desk code mapping, incoming requests, logs, analytics), and Community services (triage rules, catalogue, health camps, notices, lab services, activity logs).",
  },
];

export function TelemedicineRoles({ route }: TelemedicineRolesProps) {
  const [role, setRole] = useState<RoleKey>("patient");
  const [pharmacyStatus, setPharmacyStatus] = useState<PharmacyState>("available");

  const active = ROLE_TABS.find((r) => r.key === role)!;

  return (
    <section className="bg-paper py-16 text-ink md:py-24" aria-labelledby="roles-heading">
      <div className="editorial-container">
        <p className="editorial-label text-forest">FOUR-ROLE PLATFORM</p>
        <h2 id="roles-heading" className="editorial-section-title mt-3 text-ink">
          Who does what<span className="text-forest">.</span>
        </h2>

        {/* Accessible Role Tabs */}
        <div
          role="tablist"
          aria-label="Application roles"
          className="mt-8 flex flex-wrap gap-2 border-b border-divider-light pb-4"
        >
          {ROLE_TABS.map((tab) => {
            const selected = role === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setRole(tab.key)}
                className={`min-h-[44px] rounded-[6px] border px-5 text-sm font-medium transition-colors ${
                  selected
                    ? "border-carbon bg-carbon text-lime"
                    : "border-divider-light bg-white text-ink hover:border-carbon"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Interactive Fictional Role Mockup (stacked above copy on small displays) */}
          <div className="rounded-[8px] border border-divider-light bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider-light pb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
                {active.label} Dashboard · Sample Data
              </span>
              <span className="rounded-[4px] bg-paper-secondary px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-forest">
                Token #07 · {route === "app" ? "App Route" : "SMS Route"}
              </span>
            </div>

            {role === "patient" && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[6px] border border-divider-light bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">Visit Status</p>
                  <p className="mt-1 text-base font-semibold text-ink">Token #07 · Scheduled</p>
                  <p className="mt-1 text-xs text-secondary">
                    {route === "app" ? "Symptoms supplied (3 entries recorded)" : "SMS booking — no symptoms supplied"}
                  </p>
                </div>
                <div className="rounded-[6px] border border-divider-light bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">Pharmacy Response</p>
                  <p className="mt-1 text-base font-semibold text-forest">
                    {pharmacyStatus === "available" ? "Available" : "Not available"}
                  </p>
                  <p className="mt-1 text-xs text-secondary">Updated live by the Pharmacy tab control.</p>
                </div>
                <div className="rounded-[6px] border border-divider-light bg-paper p-4 sm:col-span-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">Language &amp; Alerts</p>
                  <p className="mt-1 text-sm text-ink">
                    English / தமிழ் interface support (selected screens) · District health-camp notices · Prescription SMS resend option shown if failed.
                  </p>
                </div>
              </div>
            )}

            {role === "doctor" && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-divider-light bg-paper p-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">Active Queue Item</p>
                    <p className="mt-1 text-base font-semibold text-ink">Token #07 · Review pending</p>
                  </div>
                  <span className="rounded-[4px] border border-forest/40 px-2.5 py-1 font-mono text-[10px] uppercase text-forest">
                    {route === "app" ? "Symptoms supplied" : "History needed"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-[6px] border border-divider-light p-3">
                    <p className="font-mono uppercase text-secondary">Notes</p>
                    <p className="mt-1 text-ink">Consultation summary &amp; review interval</p>
                  </div>
                  <div className="rounded-[6px] border border-divider-light p-3">
                    <p className="font-mono uppercase text-secondary">Lab Services</p>
                    <p className="mt-1 text-ink">Optional district lab listing</p>
                  </div>
                  <div className="rounded-[6px] border border-divider-light p-3">
                    <p className="font-mono uppercase text-secondary">Decision</p>
                    <p className="mt-1 text-ink">Doctor edits, overrides &amp; signs</p>
                  </div>
                </div>
              </div>
            )}

            {role === "pharmacy" && (
              <div className="mt-5 space-y-4">
                <div className="rounded-[6px] border border-divider-light bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-secondary">Request Reference</p>
                  <p className="mt-1 text-base font-semibold text-ink">RX-SAMPLE-007 · Token #07</p>
                  <p className="mt-1 text-xs text-secondary">
                    Search stock by medicine ID or name. Availability status only — no dispensing or payment.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-secondary">
                    Set demo status:
                  </span>
                  <button
                    type="button"
                    onClick={() => setPharmacyStatus("available")}
                    className={`min-h-[44px] rounded-[4px] border px-4 text-xs font-semibold transition-colors ${
                      pharmacyStatus === "available"
                        ? "border-lime bg-lime text-carbon"
                        : "border-divider-light text-ink hover:border-carbon"
                    }`}
                  >
                    Available
                  </button>
                  <button
                    type="button"
                    onClick={() => setPharmacyStatus("unavailable")}
                    className={`min-h-[44px] rounded-[4px] border px-4 text-xs font-semibold transition-colors ${
                      pharmacyStatus === "unavailable"
                        ? "border-carbon bg-carbon text-inverse"
                        : "border-divider-light text-ink hover:border-carbon"
                    }`}
                  >
                    Not available
                  </button>
                </div>
              </div>
            )}

            {role === "admin" && (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded-[6px] border border-divider-light bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-forest">Directory</p>
                  <ul className="mt-2 space-y-1 text-ink">
                    <li>Users &amp; roles</li>
                    <li>Hospitals &amp; doctors</li>
                    <li>Patients &amp; pharmacies</li>
                  </ul>
                </div>
                <div className="rounded-[6px] border border-divider-light bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-forest">Booking Operations</p>
                  <ul className="mt-2 space-y-1 text-ink">
                    <li>SMS code mapping desk</li>
                    <li>Incoming requests &amp; logs</li>
                    <li>Queue analytics</li>
                  </ul>
                </div>
                <div className="rounded-[6px] border border-divider-light bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-forest">Community Services</p>
                  <ul className="mt-2 space-y-1 text-ink">
                    <li>District health camps</li>
                    <li>Read-only triage rules</li>
                    <li>Lab listings &amp; notices</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Role Explanatory Copy */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
              {active.label} View
            </p>
            <h3 className="mt-2 text-3xl font-medium leading-tight tracking-[-0.03em] text-ink">
              {active.heading}
            </h3>
            <p className="mt-4 text-[16px] leading-relaxed text-secondary">{active.summary}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
