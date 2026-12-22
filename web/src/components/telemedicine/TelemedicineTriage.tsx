"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function TelemedicineTriage() {
  const [open, setOpen] = useState(false);

  return (
    <section className="border-t border-divider-light bg-paper-secondary py-16 text-ink md:py-24">
      <div className="editorial-container">
        <p className="editorial-label text-forest">DECISION SUPPORT PROTOTYPE</p>
        <h2 className="editorial-section-title mt-3 max-w-[18ch] text-ink">
          What happens when a patient enters symptoms<span className="text-forest">?</span>
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[6px] border border-divider-light bg-white p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
              01 · Patient Triage
            </p>
            <p className="mt-3 text-[16px] leading-relaxed text-secondary">
              The app normalizes symptom wording and applies local rules to produce a score, a
              low, medium or high category, and a suggested next step. Local scoring can run
              without an internet connection after the app has loaded. The project also contains
              an optional online model pathway. If it is unavailable, the app uses local rules.
            </p>
          </div>

          <div className="rounded-[6px] border border-divider-light bg-white p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
              02 · Doctor Decision Support
            </p>
            <p className="mt-3 text-[16px] leading-relaxed text-secondary">
              A separate review screen compares recorded symptoms with rule sets. It shows
              matching symptoms, possible matches and factors that contributed to the risk
              summary. The doctor can review the suggestions, edit them or record an independent
              decision.
            </p>
          </div>
        </div>

        {/* Technical Disclosure */}
        <div className="mt-6 rounded-[6px] border border-divider-light bg-white">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex min-h-[52px] w-full items-center justify-between px-6 py-3 text-left text-sm font-medium text-ink"
          >
            <span>How the rules work (technical note)</span>
            <ChevronDown
              className={`h-4 w-4 text-forest transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
          {open && (
            <div className="border-t border-divider-light px-6 py-5 text-[15px] leading-relaxed text-secondary">
              <p>
                The patient severity score, the clinician’s rule-match percentage, and the
                separate risk summary are distinct signals. The clinician view filters rules at{" "}
                <strong className="text-ink">70% overlap</strong> with the rule’s required
                symptoms — a software threshold, never a probability that a patient has a
                condition.
              </p>
              <p className="mt-3">
                Review logic can consider available age, recorded conditions, symptom
                combinations, and duration. Suggestion logic may consider recorded allergies,
                stock, and alternatives. Any inventory record is only a hint until pharmacy staff
                check availability. Not clinically validated or autonomous diagnosis.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
