import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { activitySlugs } from "@/lib/content/corporate-routes";

type SitemapEntry = {
  ar: string;
  en: string;
  priority: number;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
};

const entries: SitemapEntry[] = [
  { ar: "/", en: "/en", priority: 1, changeFrequency: "weekly" },
  { ar: "/about", en: "/en/about", priority: 0.8, changeFrequency: "monthly" },
  { ar: "/activities", en: "/en/activities", priority: 0.9, changeFrequency: "monthly" },
  ...activitySlugs.map((slug) => ({
    ar: `/activities/${slug}`,
    en: `/en/activities/${slug}`,
    priority: 0.8,
    changeFrequency: "monthly" as const,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return entries.flatMap((entry) => {
    const arUrl = `${SITE_URL}${entry.ar}`;
    const enUrl = `${SITE_URL}${entry.en}`;
    const languages = { ar: arUrl, en: enUrl, "x-default": arUrl };

    return [arUrl, enUrl].map((url) => ({
      url,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: { languages },
    }));
  });
}
