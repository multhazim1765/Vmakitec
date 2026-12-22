"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SectionTransitionProps {
  /** Which side of the dark band this curve shapes.
   *  - "top": entrance into a dark band (Reference 4)
   *  - "bottom": exit out of a dark band (Reference 3)
   */
  position: "top" | "bottom";
  /** Background colour visible above the transition */
  fromColor: string;
  /** Background colour visible below the transition */
  toColor: string;
}

const W = 1440;
const H = 150;

/**
 * Generates SVG path data for the left rounded lobe, right rounded lobe,
 * and narrow central tapered keystone bridge at scroll progress p in [0, 1].
 */
function buildBottomPaths(p: number) {
  // At p=0, curve depth is almost flat (12px). At p=1, full curved geometry (136px).
  const d = 12 + p * 124;
  // Side corner radius scales with scroll progress
  const rEdge = 4 + p * 98;
  // Inner notch curve pulls down and inward smoothly
  const innerX = 720 - (140 + p * 50);
  const innerShoulder = 640 + p * 44;
  const bridgeTopW = 14 + p * 4; // half-width at top (total ~3-5% width)
  const bridgeBotW = 24 + p * 8; // half-width at bottom

  const leftLobe = [
    `M 0 0`,
    `L ${innerShoulder} 0`,
    `Q ${686 - p * 18} ${d * 0.42} ${innerX} ${d}`,
    `L ${rEdge} ${d}`,
    `Q 0 ${d} 0 ${Math.max(0, d - rEdge)}`,
    `Z`,
  ].join(" ");

  const rightLobe = [
    `M ${W} 0`,
    `L ${W - innerShoulder} 0`,
    `Q ${W - (686 - p * 18)} ${d * 0.42} ${W - innerX} ${d}`,
    `L ${W - rEdge} ${d}`,
    `Q ${W} ${d} ${W} ${Math.max(0, d - rEdge)}`,
    `Z`,
  ].join(" ");

  // Tapered central keystone rising from the bottom of the dark shape
  const bridge = [
    `M ${720 - bridgeBotW} ${d}`,
    `L ${720 - bridgeTopW} 0`,
    `L ${720 + bridgeTopW} 0`,
    `L ${720 + bridgeBotW} ${d}`,
    `Z`,
  ].join(" ");

  return { leftLobe, rightLobe, bridge };
}

export function SectionTransition({ position, fromColor, toColor }: SectionTransitionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<SVGPathElement>(null);
  const rightRef = useRef<SVGPathElement>(null);
  const bridgeRef = useRef<SVGPathElement>(null);

  const isTop = position === "top";
  // Dark lobe color is always the dark side (toColor for top entrance, fromColor for bottom exit)
  const lobeColor = isTop ? toColor : fromColor;
  const gapColor = isTop ? fromColor : toColor;

  const initialPaths = buildBottomPaths(0.95);

  useEffect(() => {
    const el = containerRef.current;
    const left = leftRef.current;
    const right = rightRef.current;
    const bridge = bridgeRef.current;
    if (!el || !left || !right || !bridge) return;

    const applyProgress = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      const { leftLobe, rightLobe, bridge: bridgeD } = buildBottomPaths(clamped);
      left.setAttribute("d", leftLobe);
      right.setAttribute("d", rightLobe);
      bridge.setAttribute("d", bridgeD);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyProgress(1);
      return;
    }

    // Start almost flat, scrub smoothly toward full pinched geometry and reverse naturally
    applyProgress(0.05);

    const state = { p: 0.05 };
    const ctx = gsap.context(() => {
      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: () => applyProgress(state.p),
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          end: "bottom 20%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative -my-px w-full overflow-hidden leading-none"
      style={{ backgroundColor: gapColor }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={`block h-[48px] w-full sm:h-[84px] lg:h-[132px] ${
          isTop ? "scale-y-[-1]" : ""
        }`}
      >
        {/* Solid top cap strip to prevent any sub-pixel seam */}
        <rect x="0" y="0" width={W} height="2" fill={lobeColor} />
        <path ref={leftRef} d={initialPaths.leftLobe} fill={lobeColor} />
        <path ref={rightRef} d={initialPaths.rightLobe} fill={lobeColor} />
        <path ref={bridgeRef} d={initialPaths.bridge} fill={lobeColor} />
      </svg>
    </div>
  );
}
