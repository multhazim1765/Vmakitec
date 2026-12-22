"use client";

interface ComingSoonProjectProps {
  categoryName?: string;
  onExploreAll?: () => void;
  dark?: boolean;
}

/**
 * Original lightweight SVG/CSS empty-state illustration:
 * A tiny lime-green paper character wearing a miniature construction helmet
 * sitting beside an unfinished design board, drawing dotted outlines with subtle sparkles.
 */
export function ComingSoonProject({
  categoryName = "this category",
  onExploreAll,
  dark = true,
}: ComingSoonProjectProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[8px] border px-6 py-16 text-center md:py-24 ${
        dark
          ? "border-divider-dark bg-graphite text-inverse"
          : "border-divider-light bg-paper-secondary text-ink"
      }`}
    >
      <style>{`
        @keyframes csBounce {
          0%, 100% { transform: translateY(0); }
          18% { transform: translateY(-6px); }
          34% { transform: translateY(0); }
        }
        @keyframes csPencil {
          0%, 18% { transform: rotate(0deg); }
          36% { transform: rotate(-18deg) translate(2px, -3px); }
          54% { transform: rotate(-6deg) translate(5px, -1px); }
          70% { transform: rotate(-20deg) translate(1px, -4px); }
          100% { transform: rotate(0deg); }
        }
        @keyframes csDraw {
          0%, 24% { stroke-dashoffset: 120; opacity: 0.25; }
          62%, 86% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: 120; opacity: 0.25; }
        }
        @keyframes csSparkle {
          0%, 52%, 100% { opacity: 0; transform: scale(0.4); }
          68%, 80% { opacity: 1; transform: scale(1); }
        }
        @keyframes csBlink {
          0%, 82%, 88%, 100% { transform: scaleY(1); }
          85% { transform: scaleY(0.12); }
        }
        .cs-char { animation: csBounce 5.2s ease-in-out infinite; transform-origin: center bottom; }
        .cs-pencil { animation: csPencil 5.2s ease-in-out infinite; transform-origin: 86px 96px; }
        .cs-stroke { stroke-dasharray: 120; animation: csDraw 5.2s ease-in-out infinite; }
        .cs-sparkle-1 { animation: csSparkle 5.2s ease-in-out infinite; transform-origin: 184px 44px; }
        .cs-sparkle-2 { animation: csSparkle 5.2s ease-in-out 0.22s infinite; transform-origin: 198px 72px; }
        .cs-sparkle-3 { animation: csSparkle 5.2s ease-in-out 0.4s infinite; transform-origin: 118px 34px; }
        .cs-eye { animation: csBlink 5.2s ease-in-out infinite; transform-origin: center 84px; }
        @media (prefers-reduced-motion: reduce) {
          .cs-char, .cs-pencil, .cs-stroke, .cs-sparkle-1, .cs-sparkle-2, .cs-sparkle-3, .cs-eye {
            animation: none !important;
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      <svg
        viewBox="0 0 240 156"
        className="h-36 w-56 sm:h-40 sm:w-64"
        role="img"
        aria-label="Small lime paper character in a construction helmet sketching on a design board"
      >
        {/* Ground hairline */}
        <line
          x1="20"
          y1="134"
          x2="220"
          y2="134"
          stroke={dark ? "#303630" : "#D9DDD5"}
          strokeWidth="2"
        />

        {/* Unfinished Design Board */}
        <g>
          <rect
            x="114"
            y="42"
            width="90"
            height="72"
            rx="4"
            fill={dark ? "#0B0D0C" : "#FFFFFF"}
            stroke={dark ? "#464F46" : "#111411"}
            strokeWidth="2"
          />
          <line x1="132" y1="114" x2="124" y2="134" stroke={dark ? "#464F46" : "#111411"} strokeWidth="2" />
          <line x1="186" y1="114" x2="194" y2="134" stroke={dark ? "#464F46" : "#111411"} strokeWidth="2" />

          {/* Animated dotted sketch on board */}
          <rect
            className="cs-stroke"
            x="128"
            y="58"
            width="38"
            height="24"
            rx="2"
            fill="none"
            stroke="#B7F34A"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            className="cs-stroke"
            d="M128 96 H188 M174 58 H188 M174 70 H188"
            fill="none"
            stroke={dark ? "#F8F8F3" : "#28543A"}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Subtle Sparkles */}
        <path className="cs-sparkle-1" d="M184 36 L186 42 L192 44 L186 46 L184 52 L182 46 L176 44 L182 42 Z" fill="#B7F34A" />
        <path className="cs-sparkle-2" d="M198 66 L199.5 70.5 L204 72 L199.5 73.5 L198 78 L196.5 73.5 L192 72 L196.5 70.5 Z" fill="#B7F34A" />
        <path className="cs-sparkle-3" d="M118 28 L119.5 32.5 L124 34 L119.5 35.5 L118 40 L116.5 35.5 L112 34 L116.5 32.5 Z" fill="#B7F34A" />

        {/* Cute Lime Paper Character */}
        <g className="cs-char">
          {/* Paper folded body */}
          <path
            d="M48 64 L82 64 L92 76 L92 126 Q92 132 86 132 L54 132 Q48 132 48 126 Z"
            fill="#B7F34A"
            stroke="#0B0D0C"
            strokeWidth="2"
          />
          {/* Corner fold */}
          <path d="M82 64 L82 76 L92 76" fill="#A3E635" stroke="#0B0D0C" strokeWidth="1.5" />

          {/* Tiny Construction Helmet */}
          <path
            d="M44 65 C44 48, 86 48, 86 65 Z"
            fill="#F8F8F3"
            stroke="#0B0D0C"
            strokeWidth="2"
          />
          <rect x="40" y="62" width="52" height="6" rx="3" fill="#F8F8F3" stroke="#0B0D0C" strokeWidth="2" />
          <line x1="65" y1="50" x2="65" y2="62" stroke="#28543A" strokeWidth="2" />

          {/* Eyes */}
          <ellipse className="cs-eye" cx="61" cy="84" rx="2.6" ry="3.2" fill="#0B0D0C" />
          <ellipse className="cs-eye" cx="76" cy="84" rx="2.6" ry="3.2" fill="#0B0D0C" />

          {/* Smile */}
          <path d="M64 93 Q68.5 97 73 93" fill="none" stroke="#0B0D0C" strokeWidth="2" strokeLinecap="round" />

          {/* Tiny Arm holding Pencil */}
          <g className="cs-pencil">
            <line x1="86" y1="96" x2="112" y2="82" stroke="#0B0D0C" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="112,82 119,78 115,86" fill="#F8F8F3" stroke="#0B0D0C" strokeWidth="1.5" />
          </g>
        </g>
      </svg>

      <h3 className="mt-6 text-2xl font-medium tracking-[-0.025em] md:text-3xl">
        Something good is taking shape<span className="text-lime">.</span>
      </h3>
      <p className={`mt-3 max-w-md text-sm leading-relaxed ${dark ? "text-inverse/65" : "text-secondary"}`}>
        We&apos;re preparing new work for {categoryName}. Check back soon.
      </p>

      {onExploreAll && (
        <button
          type="button"
          onClick={onExploreAll}
          className="btn-lime mt-8"
        >
          Explore All Work <span className="editorial-arrow" aria-hidden="true">↗</span>
        </button>
      )}
    </div>
  );
}
