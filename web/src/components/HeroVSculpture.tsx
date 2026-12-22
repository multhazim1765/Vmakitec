"use client";

import { useRef, useState } from "react";

/**
 * Original abstract 3D glass ribbon sculpture inspired by the VMAKITEC letter "V".
 * Features flowing translucent violet/cyan/blue/pink ribbons with gentle
 * pointer-responsive tilt on desktop and crisp lightweight SVG fallback on mobile.
 */
export function HeroVSculpture() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 12, y: px * 14 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center lg:max-w-[500px]"
      style={{ perspective: "1000px" }}
    >
      {/* Ambient aura behind the V glass sculpture */}
      <div
        aria-hidden="true"
        className="aurora-orb pointer-events-none absolute inset-10 rounded-full blur-[64px]"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, rgba(57,213,255,0.45), rgba(121,80,255,0.42) 48%, rgba(255,131,197,0.34) 80%, transparent 100%)",
        }}
      />

      <div
        className="relative h-full w-full transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        <svg
          viewBox="0 0 500 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full drop-shadow-[0_32px_60px_rgba(49,92,255,0.22)]"
          aria-label="Abstract translucent 3D V-shaped glass ribbon sculpture"
          role="img"
        >
          <defs>
            <linearGradient id="vRibbonBlue" x1="60" y1="60" x2="290" y2="430" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#39D5FF" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#315CFF" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#7950FF" stopOpacity="0.88" />
            </linearGradient>

            <linearGradient id="vRibbonPink" x1="430" y1="70" x2="210" y2="430" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF83C5" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#7950FF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#39D5FF" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="vGlassSheen" x1="120" y1="50" x2="360" y2="440" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#72F5C1" stopOpacity="0.32" />
            </linearGradient>

            <linearGradient id="vBackShadow" x1="100" y1="80" x2="400" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#315CFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FF83C5" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {/* Back translucent ribbon depth layer */}
          <path
            d="M112 108C144 96 174 114 190 148L254 294L320 146C336 112 368 96 398 110C424 122 434 156 418 186L296 404C284 426 266 438 250 438C234 438 216 426 204 404L86 186C70 156 82 120 112 108Z"
            fill="url(#vBackShadow)"
            transform="translate(10 14) scale(0.96)"
          />

          {/* Left flowing glass ribbon arm */}
          <path
            d="M78 116C116 90 162 102 184 146L284 348C298 376 286 412 256 426C228 438 196 426 182 398L76 188C60 158 62 128 78 116Z"
            fill="url(#vRibbonBlue)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
          />

          {/* Right flowing glass ribbon arm */}
          <path
            d="M422 116C384 90 338 102 316 146L216 348C202 376 214 412 244 426C272 438 304 426 318 398L424 188C440 158 438 128 422 116Z"
            fill="url(#vRibbonPink)"
            fillOpacity="0.88"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.5"
          />

          {/* Glossy optical overlay ribbon crest */}
          <path
            d="M110 132C132 118 158 128 172 154L250 318L328 154C342 128 368 118 390 132C374 144 358 164 346 190L270 352C260 374 240 374 230 352L154 190C142 164 126 144 110 132Z"
            fill="url(#vGlassSheen)"
          />

          {/* Minimal orbital highlight rings */}
          <ellipse
            cx="250"
            cy="265"
            rx="196"
            ry="66"
            transform="rotate(-18 250 265)"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="1.2"
          />
          <circle cx="428" cy="196" r="5.5" fill="#39D5FF" />
          <circle cx="84" cy="316" r="4" fill="#FF83C5" />
          <circle cx="348" cy="96" r="3.5" fill="#72F5C1" />
        </svg>
      </div>
    </div>
  );
}
