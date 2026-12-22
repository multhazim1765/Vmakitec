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

export default nextConfig;
