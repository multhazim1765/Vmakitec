"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ProjectHotspot, type HotspotData } from "./ProjectHotspot";
import { ProjectControls } from "./ProjectControls";

interface HeroSlide {
  id: string;
  title: string;
  caption: string;
  image: string;
  href: string;
  external: boolean;
  statusBadge?: string;
  hotspots: HotspotData[];
}

const SLIDE_DURATION_MS = 7000;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "archviz",
    title: "VMAKITEC Archviz",
    caption: "Interactive 3D architectural walkthroughs in the browser.",
    image: "/projects/archviz/cover.jpg",
    href: "https://archviz.vmakitec.tech",
    external: true,
    hotspots: [
      { id: "ext", label: "Exterior Visualization", description: "Photorealistic dusk lighting, glazing, and site context.", x: 28, y: 34 },
      { id: "int", label: "Interior Walkthrough", description: "Explore warm interior rooms and spatial sightlines live.", x: 64, y: 52 },
      { id: "plan", label: "Interactive Floor Plan", description: "Navigate directly in the browser without installing CAD tools.", x: 46, y: 74 },
    ],
  },
  {
    id: "yas-kitchen",
    title: "YAS Kitchen",
    caption: "Chimney, stove & hob servicing website with WhatsApp booking.",
    image: "/projects/yas-kitchen/cover.jpg",
    href: "https://yaskitchen.com",
    external: true,
    hotspots: [
      { id: "resp", label: "Responsive Website", description: "Crisp desktop and mobile discovery across all service categories.", x: 32, y: 36 },
      { id: "book", label: "Service Booking", description: "Structured chimney, gas stove, and hob cleaning listings.", x: 58, y: 48 },
      { id: "wa", label: "WhatsApp Integration", description: "Direct one-tap booking enquiry routed to WhatsApp.", x: 76, y: 70 },
    ],
  },
  {
    id: "mindtwin",
    title: "MindTwin",
    caption: "Wearable health monitoring prototype with synthetic demo data.",
    image: "/projects/mindtwin/cover.jpg",
    href: "/portfolio/mindtwin",
    external: false,
    statusBadge: "In Development",
    hotspots: [
      { id: "wear", label: "Wear OS Integration", description: "Samsung Galaxy Watch4 heart rate sensor collection.", x: 30, y: 48 },
      { id: "sync", label: "Sensor Synchronization", description: "Android communication bridge relaying readings reliably.", x: 52, y: 36 },
      { id: "dash", label: "Mobile Dashboard", description: "Flutter interface displaying clean trend visualizations.", x: 72, y: 58 },
    ],
  },
  {
    id: "insta360",
    title: "360° AI Site Inspection",
    caption: "Panoramic capture, RTMP ingestion & planned vision analysis.",
    image: "/projects/insta360/cover.jpg",
    href: "/portfolio/site-inspection-360",
    external: false,
    statusBadge: "In Development",
    hotspots: [
      { id: "cap", label: "360° Capture", description: "Implemented: Insta360 X5 local RTMP video streaming.", x: 24, y: 46 },
      { id: "cv", label: "Computer Vision", description: "Planned: person, PPE compliance, and crack analysis.", x: 64, y: 40 },
      { id: "rep", label: "Inspection Reporting", description: "Planned: selected evidence snapshots and report export.", x: 76, y: 66 },
    ],
  },
  {
    id: "multo",
    title: "Multo Portfolio",
    caption: "Personal developer portfolio & digital services platform.",
    image: "/projects/multo/cover.jpg",
    href: "https://multo.dev",
    external: true,
    hotspots: [
      { id: "pf", label: "Personal Portfolio", description: "AI & Data Science profile paired with clean typography.", x: 28, y: 34 },
      { id: "proj", label: "Technical Projects", description: "Structured engineering showcase across web and mobile.", x: 58, y: 46 },
      { id: "svc", label: "Digital Services", description: "Development offerings and Tamil Nadu e-Sevai guidance.", x: 76, y: 68 },
    ],
  },
];

export function HeroProjectShowcase() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [inView, setInView] = useState(true);
  const [openHotspotId, setOpenHotspotId] = useState<string | null>(null);
  const [progressKey, setProgressKey] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0, r: 0 });

  const rootRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const isPaused =
    manualPaused || hovered || focused || tabHidden || !inView || openHotspotId !== null;

  const goTo = useCallback((idx: number) => {
    const next = (idx + HERO_SLIDES.length) % HERO_SLIDES.length;
    setCurrentIndex(next);
    setOpenHotspotId(null);
    setProgressKey((k) => k + 1);
  }, []);

  const handleNext = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  const handlePrev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);

  // Auto-advance every 7 seconds when not paused
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setTimeout(() => {
      handleNext();
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [isPaused, currentIndex, handleNext]);

  // Pause when browser tab is inactive
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Pause when showcase leaves viewport
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Close open hotspot on Escape
  useEffect(() => {
    if (!openHotspotId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenHotspotId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openHotspotId]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    // Max: 12px horizontal, 8px vertical, 2deg rotation
    setTilt({
      x: px * 24 * 0.5,
      y: py * 16 * 0.5,
      r: px * 4 * 0.5,
    });
  };

  const resetPointer = () => setTilt({ x: 0, y: 0, r: 0 });

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 48) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  const slide = HERO_SLIDES[currentIndex];

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        resetPointer();
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onClick={() => setOpenHotspotId(null)}
      className="relative w-full"
    >
      {/* Dimensional visual stage sitting cleanly on ivory paper with soft contact shadow */}
      <div
        onPointerMove={handlePointerMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[16/10] w-full overflow-visible transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0) rotate(${tilt.r}deg)`,
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[6px] shadow-[0_28px_56px_-26px_rgba(11,13,12,0.34)]">
          {HERO_SLIDES.map((item, idx) => {
            const active = idx === currentIndex;
            const mediaContent = (
              <img
                src={item.image}
                alt={`${item.title} preview`}
                loading={idx === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
            );

            return (
              <div
                key={item.id}
                aria-hidden={!active}
                className={`absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  active
                    ? "z-10 translate-x-0 scale-100 opacity-100"
                    : "pointer-events-none z-0 translate-x-3 scale-[1.03] opacity-0"
                }`}
              >
                {item.external ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={active ? 0 : -1}
                    aria-label={`Open ${item.title} website`}
                    className="block h-full w-full"
                  >
                    {mediaContent}
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    tabIndex={active ? 0 : -1}
                    aria-label={`View ${item.title} case study`}
                    className="block h-full w-full"
                  >
                    {mediaContent}
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* Interactive Lime Hotspots for Active Slide */}
        {slide.hotspots.map((hs) => (
          <ProjectHotspot
            key={`${slide.id}-${hs.id}`}
            hotspot={hs}
            isOpen={openHotspotId === hs.id}
            onToggle={() =>
              setOpenHotspotId((curr) => (curr === hs.id ? null : hs.id))
            }
          />
        ))}
      </div>

      {/* Caption */}
      <p className="mt-3 text-[13px] text-secondary">{slide.caption}</p>

      {/* Controls underneath */}
      <ProjectControls
        currentIndex={currentIndex}
        total={HERO_SLIDES.length}
        title={slide.title}
        href={slide.href}
        external={slide.external}
        statusBadge={slide.statusBadge}
        paused={isPaused}
        progressKey={progressKey}
        durationMs={SLIDE_DURATION_MS}
        onPrev={handlePrev}
        onNext={handleNext}
        onTogglePause={() => setManualPaused((p) => !p)}
      />
    </div>
  );
}
