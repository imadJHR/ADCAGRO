import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { aboutContent } from "@/lib/content/about";

/*
 * Corporate route metadata. The parent locale layout provides metadataBase and
 * the shared icon/OG configuration; here we only override what is specific to
 * the About page, including the language alternates.
 */
export function aboutMetadata(locale: Locale): Metadata {
  const content = aboutContent[locale];
  const path = locale === "ar" ? "/about" : "/en/about";

  return {
    title: content.meta.title,
    description: content.meta.description,
    alternates: {
      canonical: path,
      languages: {
        ar: "/about",
        en: "/en/about",
        "x-default": "/about",
      },
    },
    openGraph: {
      title: content.meta.title,
      description: content.meta.description,
      type: "website",
      siteName: "ADC",
      locale: locale === "ar" ? "ar" : "en",
      url: path,
      images: [
        {
          url: "/brand/social-logo.png",
          width: 1200,
          height: 630,
          alt: "Agricultural Development Company logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: content.meta.title,
      description: content.meta.description,
      images: ["/brand/social-logo.png"],
    },
  };
}
