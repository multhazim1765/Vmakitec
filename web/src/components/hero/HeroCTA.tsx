import Link from "next/link";

/**
 * Bottom hero content: thin divider, concise studio summary,
 * animated lime Start a Project CTA, and outlined View Our Work anchor.
 */
export function HeroCTA() {
  return (
    <div className="border-t border-divider-light pt-6 md:pt-8">
      <p className="max-w-md text-[17px] leading-[1.55] text-secondary md:text-[18px]">
        We&apos;re a Chennai team building websites, mobile apps, AI tools and
        interactive 3D experiences.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Link
          href="/contact"
          className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-[6px] border border-lime bg-lime px-6 text-[14px] font-semibold text-carbon transition-colors duration-300 hover:border-carbon"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 origin-bottom scale-y-0 bg-carbon transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
          />
          <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
            Start a Project
          </span>
          <span
            aria-hidden="true"
            className="relative z-10 inline-block transition-all duration-300 group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:text-lime"
          >
            ↗
          </span>
        </Link>

        <a
          href="#work"
          className="group inline-flex h-12 items-center justify-center gap-2 rounded-[6px] border border-carbon bg-transparent px-6 text-[14px] font-medium text-carbon transition-colors duration-300 hover:bg-carbon hover:text-inverse"
        >
          <span>View Our Work</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-300 group-hover:translate-y-[3px]"
          >
            ↓
          </span>
        </a>
      </div>
    </div>
  );
}
