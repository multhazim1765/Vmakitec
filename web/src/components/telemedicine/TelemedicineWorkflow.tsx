"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

type RouteMode = "app" | "sms";
type SmsEdgeCase = "valid" | "unmapped";
type ConfirmationState = "queued" | "sent" | "failed";

interface FlowStep {
  id: string;
  label: string;
  actor: "Patient" | "System" | "Clinic" | "Doctor" | "Pharmacy";
  detail: string;
  tag?: string;
}

const APP_STEPS: FlowStep[] = [
  {
    id: "app-start",
    label: "Patient app",
    actor: "Patient",
    detail: "Selects district and enters symptoms using the checklist or free-text input.",
  },
  {
    id: "triage",
    label: "Symptoms & triage",
    actor: "System",
    detail: "Normalizes wording and applies local rules to produce a score, category, and next step. Runs locally once loaded.",
    tag: "Symptoms supplied",
  },
  {
    id: "slot",
    label: "Choose doctor & slot",
    actor: "Patient",
    detail: "Picks a doctor using district, selected specialty, and available appointment slots. The patient chooses the slot.",
  },
  {
    id: "token",
    label: "Appointment Token #07",
    actor: "Clinic",
    detail: "Enters the clinic queue with booking status recorded separately from any message status.",
    tag: "Token #07",
  },
  {
    id: "doctor",
    label: "Doctor review",
    actor: "Doctor",
    detail: "Sees submitted symptoms and triage record, reviews history, and makes the independent clinical decision.",
  },
  {
    id: "rx",
    label: "Prescription update",
    actor: "Doctor",
    detail: "Outputs two parallel updates: a summary for the patient and a stock check request to the selected pharmacy.",
  },
  {
    id: "pharmacy",
    label: "Pharmacy availability",
    actor: "Pharmacy",
    detail: "Pharmacy staff check inventory and report Available or Not available. Does not dispense, reserve, or process payment.",
  },
];

const SMS_VALID_STEPS: FlowStep[] = [
  {
    id: "sms-start",
    label: "Basic phone",
    actor: "Patient",
    detail: "Has SMS coverage without mobile data. Sends a structured booking code to the clinic gateway.",
  },
  {
    id: "sms-code",
    label: "SMS: BOOK 3812",
    actor: "System",
    detail: "Inbound text supplies a doctor code only. Duplicate provider message IDs do not create extra bookings.",
    tag: "Symptoms not collected by SMS",
  },
  {
    id: "sms-map",
    label: "Valid doctor mapping",
    actor: "System",
    detail: "Matches code 3812 to a configured hospital and doctor in the SMS booking desk.",
  },
  {
    id: "sms-slot",
    label: "Assign date & slot",
    actor: "Clinic",
    detail: "Assigns the next eligible date and slot, generates Appointment Token #07, and attempts a confirmation SMS.",
    tag: "Token #07",
  },
  {
    id: "sms-doctor",
    label: "Doctor review",
    actor: "Doctor",
    detail: "Queue clearly shows 'Symptoms not collected by SMS' so the clinician knows history must still be gathered.",
  },
  {
    id: "sms-rx",
    label: "Prescription update",
    actor: "Doctor",
    detail: "After consultation, issues a prescription update to the patient and selected pharmacy in parallel.",
  },
  {
    id: "sms-pharmacy",
    label: "Pharmacy availability",
    actor: "Pharmacy",
    detail: "Staff mark availability; a status change can trigger a follow-up notification SMS attempt.",
  },
];

const SMS_INVALID_STEPS: FlowStep[] = [
  {
    id: "sms-start",
    label: "Basic phone",
    actor: "Patient",
    detail: "Sends a fictional unmapped booking code such as BOOK 9999.",
  },
  {
    id: "sms-check",
    label: "Validate mapping",
    actor: "System",
    detail: "Checks configured district, hospital, and doctor code mappings in the SMS booking desk.",
  },
  {
    id: "sms-stop",
    label: "Request stops",
    actor: "System",
    detail: "No matching hospital/doctor exists. No appointment token or booking is created.",
    tag: "No booking created",
  },
];

interface TelemedicineWorkflowProps {
  route: RouteMode;
  onRouteChange: (mode: RouteMode) => void;
}

export function TelemedicineWorkflow({ route, onRouteChange }: TelemedicineWorkflowProps) {
  const [smsCase, setSmsCase] = useState<SmsEdgeCase>("valid");
  const [smsConfirm, setSmsConfirm] = useState<ConfirmationState>("queued");
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps =
    route === "app"
      ? APP_STEPS
      : smsCase === "unmapped"
        ? SMS_INVALID_STEPS
        : SMS_VALID_STEPS;

  const safeIndex = Math.min(activeIndex, steps.length - 1);
  const current = steps[safeIndex];

  useEffect(() => {
    setActiveIndex(0);
  }, [route, smsCase]);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [playing, steps.length]);

  const handleReplay = () => {
    setActiveIndex(0);
    setPlaying(true);
  };

  return (
    <section className="bg-carbon-ambient py-16 text-inverse md:py-24" aria-labelledby="follow-visit-heading">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="editorial-label text-lime">INTERACTIVE WORKFLOW · SAMPLE DATA</p>
            <h2 id="follow-visit-heading" className="editorial-section-title mt-3 text-inverse">
              Follow a visit<span className="text-lime">.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-inverse/70">
              Compare how a smartphone visit and a basic-phone SMS request enter the same clinic
              queue (<strong className="font-mono text-lime">Token #07</strong>). Notice that SMS
              booking never triggers symptom triage.
            </p>
          </div>

          {/* Primary Route Selector */}
          <div
            role="tablist"
            aria-label="Booking route"
            className="inline-flex rounded-[6px] border border-divider-dark bg-graphite p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={route === "app"}
              onClick={() => onRouteChange("app")}
              className={`min-h-[44px] rounded-[4px] px-4 text-sm font-medium transition-colors ${
                route === "app"
                  ? "bg-lime text-carbon"
                  : "text-inverse/75 hover:text-inverse"
              }`}
            >
              Patient app
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={route === "sms"}
              onClick={() => onRouteChange("sms")}
              className={`min-h-[44px] rounded-[4px] px-4 text-sm font-medium transition-colors ${
                route === "sms"
                  ? "bg-lime text-carbon"
                  : "text-inverse/75 hover:text-inverse"
              }`}
            >
              Basic phone · SMS
            </button>
          </div>
        </div>

        {/* SMS Edge-Case Controls */}
        {route === "sms" && (
          <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-divider-dark py-4 text-xs">
            <span className="font-mono uppercase tracking-[0.08em] text-inverse/55">SMS Scenario:</span>
            <button
              type="button"
              onClick={() => setSmsCase("valid")}
              className={`min-h-[38px] rounded-[4px] border px-3 font-mono uppercase tracking-[0.06em] transition-colors ${
                smsCase === "valid"
                  ? "border-lime bg-lime/15 text-lime"
                  : "border-divider-dark text-inverse/70 hover:text-inverse"
              }`}
            >
              Valid: BOOK 3812
            </button>
            <button
              type="button"
              onClick={() => setSmsCase("unmapped")}
              className={`min-h-[38px] rounded-[4px] border px-3 font-mono uppercase tracking-[0.06em] transition-colors ${
                smsCase === "unmapped"
                  ? "border-lime bg-lime/15 text-lime"
                  : "border-divider-dark text-inverse/70 hover:text-inverse"
              }`}
            >
              Unmapped code
            </button>

            {smsCase === "valid" && (
              <>
                <span className="ml-auto font-mono uppercase tracking-[0.08em] text-inverse/55">
                  Confirmation SMS:
                </span>
                {(["queued", "sent", "failed"] as ConfirmationState[]).map((state) => (
                  <button
                    key={state}
                    type="button"
                    onClick={() => setSmsConfirm(state)}
                    className={`min-h-[38px] rounded-[4px] border px-2.5 font-mono uppercase tracking-[0.06em] transition-colors ${
                      smsConfirm === state
                        ? "border-inverse bg-inverse text-carbon"
                        : "border-divider-dark text-inverse/65 hover:text-inverse"
                    }`}
                  >
                    {state}
                  </button>
                ))}
              </>
            )}
          </div>
        )}

        {/* Branching Flow Steps (Horizontal on lg+, vertical on phones) */}
        <ol className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {steps.map((step, i) => {
            const isActive = i === safeIndex;
            const isPast = i < safeIndex;
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setActiveIndex(i);
                  }}
                  aria-current={isActive ? "step" : undefined}
                  className={`flex h-full min-h-[118px] w-full flex-col justify-between rounded-[6px] border p-4 text-left transition-all ${
                    isActive
                      ? "border-lime bg-dark-surface text-inverse"
                      : isPast
                        ? "border-lime/40 bg-graphite text-inverse/90"
                        : "border-divider-dark bg-graphite/60 text-inverse/65 hover:border-inverse/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
                      0{i + 1} · {step.actor}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isActive ? "bg-lime" : isPast ? "bg-lime/55" : "bg-divider-dark"
                      }`}
                    />
                  </div>
                  <p className="mt-3 text-[15px] font-medium leading-snug">{step.label}</p>
                  {step.tag && (
                    <span className="mt-2 inline-block self-start rounded-[4px] border border-divider-dark px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.04em] text-lime">
                      {step.tag}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Active Step Explanation + Playback Controls + Separate Booking/SMS Status */}
        <div className="mt-8 grid grid-cols-1 gap-6 rounded-[6px] border border-divider-dark bg-graphite p-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-lime">
              Step 0{safeIndex + 1} / 0{steps.length} · {current.actor}
            </p>
            <h3 className="mt-1.5 text-2xl font-medium tracking-[-0.02em] text-inverse">
              {current.label}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-inverse/75">{current.detail}</p>
          </div>

          <div className="space-y-4 lg:col-span-5 lg:border-l lg:border-divider-dark lg:pl-6">
            {/* Separate booking vs SMS confirmation status */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-[4px] border border-divider-dark bg-carbon p-3">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-inverse/50">
                  Booking Status
                </p>
                <p className="mt-1 font-medium text-lime">
                  {route === "sms" && smsCase === "unmapped" ? "Not created" : "Booked · #07"}
                </p>
              </div>
              <div className="rounded-[4px] border border-divider-dark bg-carbon p-3">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-inverse/50">
                  {route === "sms" ? "Confirmation SMS" : "Triage Record"}
                </p>
                <p className="mt-1 font-medium text-inverse">
                  {route === "sms"
                    ? smsCase === "unmapped"
                      ? "Not sent"
                      : smsConfirm === "queued"
                        ? "Queued (pending)"
                        : smsConfirm === "sent"
                          ? "Attempted"
                          : "Failed (retryable)"
                    : "Symptoms supplied"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-lime bg-lime px-4 text-xs font-semibold text-carbon hover:bg-lime-hover"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border border-divider-dark px-3.5 text-xs text-inverse hover:border-lime"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Replay
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
