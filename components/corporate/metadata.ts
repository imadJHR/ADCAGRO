import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { aboutContent } from "@/lib/content/about";
import { corporatePath, type CorporateRoute } from "@/lib/content/corporate-routes";

/*
 * Corporate route metadata. The parent locale layout provides metadataBase and
 * the shared icon/OG configuration; here we only override what is specific to
 * the About page, including the language alternates.
 */
export function aboutMetadata(locale: Locale): Metadata {
  return corporateMetadata(locale, "/about", aboutContent[locale].meta);
}

export function corporateMetadata(locale: Locale, route: CorporateRoute, meta: { title: string; description: string }): Metadata {
  const path = corporatePath(locale, route);

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: path,
      languages: {
        ar: corporatePath("ar", route),
        en: corporatePath("en", route),
        "x-default": corporatePath("ar", route),
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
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
      title: meta.title,
      description: meta.description,
      images: ["/brand/social-logo.png"],
    },
  };
}
