import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/login", destination: "/sign-in", permanent: false },
      { source: "/why-us", destination: "/portfolio", permanent: false },
      { source: "/about", destination: "/studio", permanent: false },
      { source: "/tech-stack", destination: "/#technology", permanent: false },
      { source: "/leave-feedback", destination: "/feedback", permanent: false },
    ];
  },
};

export default async function config(phase: string) {
  // Also covers direct "next build" calls from Vercel.
  if (phase === "phase-production-build" || phase === "phase-development-server") {
    const prepareImages = require("./scripts/public-images.cjs");
    await prepareImages();
  }
  return nextConfig;
}
