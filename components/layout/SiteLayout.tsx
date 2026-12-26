import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import type { Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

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
    images: [{ url: "/brand/social-logo.png", width: 1200, height: 630, alt: "Agricultural Development Company logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ADC — Agricultural Development Company",
    description: "From Seed to World.",
    images: ["/brand/social-logo.png"],
  },
};

export function siteMetadata(locale: Locale): Metadata {
  const ar = locale === "ar";
  const title = ar ? "شركة التنمية الزراعية | ADC" : "ADC — Agricultural Development Company";
  const description = ar ? "شركة التنمية الزراعية: إدارة المزارع والإنتاج، والتقنيات الزراعية، والتصدير وسلاسل الإمداد." : "From Seed to World.";
  return {
    ...baseMetadata,
    title,
    description,
    alternates: {
      canonical: ar ? "/" : "/en",
      languages: { ar: "/", en: "/en", "x-default": "/" },
    },
    openGraph: { ...baseMetadata.openGraph, title, description, locale: ar ? "ar" : "en", url: ar ? "/" : "/en" },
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
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
