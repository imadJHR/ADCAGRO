import type { Locale } from "@/lib/i18n";

export const activitySlugs = ["farm-management", "agricultural-drones", "agritech", "export-supply"] as const;
export type ActivitySlug = (typeof activitySlugs)[number];
export type CorporateRoute = "/about" | "/activities" | `/activities/${ActivitySlug}`;

export function corporatePath(locale: Locale, route: CorporateRoute): string {
  return locale === "en" ? "/en" + route : route;
}

export function activityPath(locale: Locale, slug: ActivitySlug): string {
  return corporatePath(locale, `/activities/${slug}`);
}

const anchorRoutes: Record<string, ActivitySlug> = {
  "#farm-management": "farm-management",
  "#agricultural-drones": "agricultural-drones",
  "#agritech": "agritech",
  "#export": "export-supply",
};

export function activityFromAnchor(locale: Locale, anchor: string): string {
  const slug = anchorRoutes[anchor];
  return slug ? activityPath(locale, slug) : corporatePath(locale, "/activities");
}
