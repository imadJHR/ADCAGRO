import type { Metadata } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import type { Locale } from "@/lib/i18n";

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
  metadataBase: new URL("https://www.adcagro.com"),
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

const arabicFont = Noto_Sans_Arabic({
  variable: "--font-adc-arabic",
  subsets: ["arabic"],
  display: "swap",
  preload: false,
});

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
      className={`${geistSans.variable} ${geistMono.variable} ${arabicFont.variable}`}
    >
      <body className="min-h-screen antialiased">
        <Script id="adc-reload-scroll" strategy="beforeInteractive">{"(() => {\n  const navigation = performance.getEntriesByType(\"navigation\")[0];\n  const isReload = navigation\n    ? navigation.type === \"reload\"\n    : performance.navigation?.type === 1;\n  if (!isReload || ![\"/\", \"/en\", \"/en/\"].includes(window.location.pathname)) return;\n\n  const previousRestoration = history.scrollRestoration;\n  history.scrollRestoration = \"manual\";\n\n  // Remove a previous chapter hash only on reload, not on direct visits.\n  if (location.hash) {\n    history.replaceState(history.state, \"\", location.pathname + location.search);\n  }\n\n  let interacted = false;\n  const inputEvents = [\"wheel\", \"touchstart\", \"pointerdown\", \"keydown\"];\n  const markInteraction = () => { interacted = true; };\n  inputEvents.forEach(type => window.addEventListener(type, markInteraction, { passive: true }));\n  const reset = () => {\n    if (!interacted) window.scrollTo({ top: 0, left: 0, behavior: \"instant\" });\n  };\n\n  reset();\n  const finish = () => {\n    requestAnimationFrame(() => {\n      reset();\n      requestAnimationFrame(() => {\n        reset();\n        history.scrollRestoration = previousRestoration;\n        inputEvents.forEach(type => window.removeEventListener(type, markInteraction));\n      });\n    });\n  };\n  if (document.readyState === \"complete\") finish();\n  else window.addEventListener(\"pageshow\", finish, { once: true });\n})();"}</Script>
        {children}
      </body>
    </html>
  );
}