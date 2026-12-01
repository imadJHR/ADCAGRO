import { tr, type Locale } from "@/lib/i18n";
import { anchorHref, homePath } from "./about";
import { activityPath, corporatePath, type CorporateRoute } from "./corporate-routes";

export type SiteRoute = "/" | CorporateRoute;
export const activityNavigation = [
  { slug: "farm-management", label: "Farm Management & Production" },
  { slug: "agricultural-drones", label: "Agricultural Drones" },
  { slug: "agritech", label: "Agritech & Filahi" },
  { slug: "export-supply", label: "Export & Supply Chain" },
] as const;

export function sitePath(locale: Locale, route: SiteRoute) {
  return route === "/" ? homePath(locale) : corporatePath(locale, route);
}

export function siteNavigation(locale: Locale, route: SiteRoute) {
  const home = route === "/";
  const anchor = (hash: string) => home ? hash : anchorHref(locale, hash);
  const activities = activityNavigation.map(({ slug, label }) => ({
    href: activityPath(locale, slug), label: tr(locale, label),
    current: route === `/activities/${slug}`,
  }));
  return {
    home: { href: home ? "#home" : homePath(locale), label: tr(locale, "Home"), current: home },
    about: { href: corporatePath(locale, "/about"), label: tr(locale, "About"), current: route === "/about" },
    activities: { href: corporatePath(locale, "/activities"), label: tr(locale, "Our Activities"), current: route === "/activities", section: route.startsWith("/activities") },
    products: { href: anchor("#products"), label: tr(locale, "Our Products"), current: false },
    contact: { href: anchor("#contact"), label: tr(locale, "Contact"), current: false },
    children: activities,
    disclosureLabel: locale === "ar" ? "عرض مجالات العمل" : "Show activity pages",
  };
}
