import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import type { Locale } from "@/lib/i18n";
import { SITE_NAME_AR, SITE_URL } from "@/lib/site";

import "@/app/globals.css";
import "@/app/rtl.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const baseMetadata: Metadata = {
  title: "ADC — Agricultural Development Company",
  description: "From Seed to World.",
  metadataBase: new URL(SITE_URL),
  verification: {
    google: "3RtVtTldhqpUQFZO9MLfnGxFA-3tXcmYXfZRrBC9d3Q",
  },
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/brand/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "ADC — Agricultural Development Company",
    description: "From Seed to World.",
    type: "website",
    siteName: "ADC",
    images: [{ url: "/brand/social-logo-holding.png", width: 1731, height: 909, alt: "Agricultural Development Company logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ADC — Agricultural Development Company",
    description: "From Seed to World.",
    images: ["/brand/social-logo-holding.png"],
  },
};

export function siteMetadata(locale: Locale): Metadata {
  const ar = locale === "ar";
  const title = ar ? `${SITE_NAME_AR} | ADC` : "ADC — Agricultural Development Company";
  const description = ar ? `${SITE_NAME_AR}: إدارة المزارع والإنتاج، والتقنيات الزراعية، والتصدير وسلاسل الإمداد.` : "From Seed to World.";
  return {
    ...baseMetadata,
    title,
    description,
    applicationName: ar ? SITE_NAME_AR : "ADC",
    alternates: {
      canonical: ar ? "/" : "/en",
      languages: { ar: "/", en: "/en", "x-default": "/" },
    },
    openGraph: {
      ...baseMetadata.openGraph,
      title,
      description,
      siteName: ar ? SITE_NAME_AR : "ADC",
      locale: ar ? "ar" : "en",
      url: ar ? "/" : "/en",
      images: [{
        url: "/brand/social-logo-holding.png",
        width: 1731,
        height: 909,
        alt: ar ? `شعار ${SITE_NAME_AR}` : "Agricultural Development Company logo",
      }],
    },
    twitter: { ...baseMetadata.twitter, title, description },
  };
}

interface RootLayoutProps {
  locale: Locale;
  children: ReactNode;
}

export default function RootLayout({
  locale,
  children,
}: RootLayoutProps) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME_AR,
        alternateName: ["ADC", "Agricultural Development Company"],
        url: SITE_URL,
        logo: `${SITE_URL}/brand/logo-header-holding.png`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME_AR,
        alternateName: "ADC",
        url: SITE_URL,
        inLanguage: ["ar", "en"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
