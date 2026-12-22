import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://vmakitec.tech"),
  title: {
    default: "VMAKITEC — Design & Technology Studio, Chennai",
    template: "%s | VMAKITEC",
  },
  description:
    "VMAKITEC is a Chennai-based design and technology studio building websites, mobile applications, AI solutions, data analytics, and interactive 3D experiences for businesses.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "VMAKITEC",
    title: "VMAKITEC — Design & Technology Studio, Chennai",
    description:
      "Websites, apps and AI for everyday work. A Chennai-based team building reliable digital products for businesses.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "VMAKITEC Services and Tech Solutions",
    url: "https://vmakitec.tech",
    email: "vmakitec@gmail.com",
    telephone: "+91-9600244885",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Chennai",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    sameAs: [
      "https://www.instagram.com/vmakitec?igsh=cDg3c2hqZGFnZXp5",
      "https://www.linkedin.com/in/vmakitec-services-and-tech-solutions-1b0309419/",
      "https://github.com/vmakitec",
    ],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased selection:bg-lime selection:text-carbon">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
