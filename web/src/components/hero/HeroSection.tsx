import { HeroTypography } from "./HeroTypography";
import { HeroCTA } from "./HeroCTA";
import HeroShowcase from "../vma-showcase/HeroShowcase.mjs";

/**
 * Editorial 2-column Hero (48% left / 52% right on desktop).
 * Right column mounts the supplied 5-slide interactive HeroShowcase
 * with real-time Three.js GLB villa construction animation.
 */
export function HeroSection() {
  return (
    <section className="bg-paper pt-10 pb-14 md:pt-14 md:pb-20 lg:pt-16 lg:pb-24">
      <div className="editorial-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left Column: Typography + Desktop Bottom CTA */}
          <div className="flex flex-col justify-between lg:col-span-5 lg:pr-2">
            <HeroTypography />
            <div className="mt-10 hidden lg:block">
              <HeroCTA />
            </div>
          </div>

          {/* Right Column: Supplied 5-Slide Interactive Showcase (direct on ivory paper, no card) */}
          <div className="lg:col-span-7">
            <HeroShowcase
              mindTwinHref="/portfolio/mindtwin"
              inspectionHref="/portfolio/site-inspection-360"
            />
          </div>

          {/* Mobile/Tablet Bottom Content (ordered below showcase) */}
          <div className="lg:hidden">
            <HeroCTA />
          </div>
        </div>
      </div>
    </section>
  );
}
