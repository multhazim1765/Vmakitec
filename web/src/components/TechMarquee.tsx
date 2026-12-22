"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

const ALL_TECH = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "FastAPI",
  "Laravel",
  "Flutter",
  "Dart",
  "Python",
  "TensorFlow",
  "Gemini AI",
  "MySQL",
  "PostgreSQL",
  "MongoDB",
  "Power BI",
  "AWS",
  "Azure",
  "Docker",
  "Terraform",
  "WebGL",
  "GitHub",
];

export function TechMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <section id="technology" className="bg-aurora-dark relative overflow-hidden py-20 text-white md:py-24">
      <div className="aurora-container mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="aurora-eyebrow text-cyan">06 / TECHNOLOGY STACK</p>
          <h2 className="aurora-section-title mt-3 text-white">
            Built with <span className="text-gradient-cool">modern tools</span>.
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/85 backdrop-blur-sm transition-colors hover:bg-white/10"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? "Resume" : "Pause"}</span>
        </button>
      </div>

      <div className="relative overflow-hidden py-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#080B14] to-transparent sm:w-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#080B14] to-transparent sm:w-28"
        />

        <div className={`marquee-track gap-4 ${paused ? "paused" : ""}`}>
          {[...ALL_TECH, ...ALL_TECH].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-6 py-3 font-mono text-sm text-white/85 backdrop-blur-sm transition-colors hover:border-cyan/50 hover:text-white"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
