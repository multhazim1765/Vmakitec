import { AnimatedUnderline } from "./AnimatedUnderline";

/**
 * Editorial hero typography with line-by-line masked reveal (100ms stagger)
 * and a subtle lime square punctuation mark.
 */
export function HeroTypography() {
  return (
    <div>
      <p className="editorial-label flex items-center gap-2.5 text-forest">
        <span className="inline-block h-2 w-2 shrink-0 bg-lime" aria-hidden="true" />
        <span>DESIGN &amp; TECHNOLOGY STUDIO · CHENNAI, INDIA</span>
      </p>

      <h1
        className="mt-6 font-medium leading-[0.95] tracking-[-0.045em] text-carbon md:mt-8"
        style={{ fontSize: "clamp(46px, 5.8vw, 108px)" }}
      >
        <span className="block overflow-hidden pb-1">
          <span className="hero-line-reveal block" style={{ animationDelay: "60ms" }}>
            Websites, apps
          </span>
        </span>
        <span className="block overflow-hidden pb-1">
          <span className="hero-line-reveal block" style={{ animationDelay: "160ms" }}>
            and AI for
          </span>
        </span>
        <span className="block overflow-hidden pb-3">
          <span className="hero-line-reveal block" style={{ animationDelay: "260ms" }}>
            <AnimatedUnderline>everyday</AnimatedUnderline> work
            <span
              aria-hidden="true"
              className="ml-2 inline-block h-[0.14em] w-[0.14em] bg-lime align-baseline"
            />
          </span>
        </span>
      </h1>
    </div>
  );
}
