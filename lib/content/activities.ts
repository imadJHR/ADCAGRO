import { tr, type Locale } from "@/lib/i18n";
import { aboutContent, type AboutContent, type CorporateMediaSlot } from "./about";
import { activitySlugs, type ActivitySlug } from "./corporate-routes";

type Pair = [string, string];
interface ActivityDefinition {
  name: string;
  title: { ar: Pair; en: Pair };
  lead: string;
  alt: { ar: string; en: string };
  detailAlt: { ar: string; en: string };
  capabilities: Pair[];
}
const definitions: Record<ActivitySlug, ActivityDefinition> = {
  "farm-management": {
    name: "Farm Management & Production",
    title: { ar: ["من تجهيز الأرض", "إلى الحصاد"], en: ["From the land", "to harvest."] },
    lead: "From land preparation to harvest, we combine agricultural expertise, resource management and technology to guide every stage of production.",
    alt: { ar: "مشهد توضيحي لبستان زيتون في وادٍ زراعي", en: "Illustrative olive orchard in a dry agricultural valley" },
    detailAlt: { ar: "يدان تتفقدان التربة قرب خط تنقيط", en: "Hands checking soil beside a drip irrigation line" },
    capabilities: [
      ["Land Preparation", "Preparing the land to establish the foundations of productive agriculture."],
      ["Water Management", "Managing irrigation and water resources to support efficient crop development."],
      ["Crop Management", "Combining agronomic expertise and field monitoring throughout the growing cycle."],
      ["Production", "Guiding agricultural production from cultivation to harvest."],
    ],
  },
  "agricultural-drones": {
    name: "Agricultural Drones",
    title: { ar: ["رؤية من الجو", "للزراعة الدقيقة"], en: ["Precision", "from above."] },
    lead: "Bringing a new perspective to agriculture through aerial technology, targeted operations and intelligent field monitoring.",
    alt: { ar: "مشهد توضيحي لتقنيات الطائرات المسيّرة الزراعية", en: "Illustrative agricultural drone above green crop rows" },
    detailAlt: { ar: "منظر جوي لصفوف المحاصيل", en: "Aerial view of patterned crop strips" },
    capabilities: [
      ["Aerial Monitoring", "Observe crop conditions and agricultural landscapes from a new perspective."],
      ["Precision Spraying", "Support targeted agricultural applications through aerial technology."],
      ["Field Intelligence", "Transform aerial observations into actionable agricultural insights."],
    ],
  },
  agritech: {
    name: "Agritech & Filahi",
    title: { ar: ["التكنولوجيا الزراعية", "في خدمة الأرض"], en: ["Intelligence", "rooted in nature."] },
    lead: "Connecting agricultural expertise with digital technology to better understand the land and support informed decisions.",
    alt: { ar: "مشهد توضيحي لتقنية مراقبة الحقول", en: "Illustrative field worker inspecting rows with a handheld device" },
    detailAlt: { ar: "مجسّ لرطوبة التربة قرب صف من المحاصيل", en: "Soil-moisture probe beside a crop row" },
    capabilities: [
      ["Connected Agriculture", "Connecting field observations and agricultural information."],
      ["Digital Intelligence", "Transforming agricultural data into meaningful insights."],
      ["Smarter Decisions", "Supporting informed decisions throughout the agricultural cycle."],
    ],
  },
  "export-supply": {
    name: "Export & Supply Chain",
    title: { ar: ["من الحصاد", "إلى الأسواق العالمية"], en: ["From harvest", "to global markets."] },
    lead: "Connecting agriculture with distribution through a coordinated supply chain, from the field to the market.",
    alt: { ar: "صورة توضيحية لتعبئة المنتجات الزراعية", en: "Illustrative agricultural produce packing facility" },
    detailAlt: { ar: "صورة توضيحية للحمضيات", en: "Crates of harvested citrus ready for packing" },
    capabilities: [
      ["Harvest & sourcing", "Connecting agricultural production with market requirements."],
      ["Quality & preparation", "Preparing products with attention to consistency and quality."],
      ["Packaging & handling", "Organizing products for the next stage of distribution."],
      ["Logistics & markets", "Coordinating the journey from production to market."],
    ],
  },
};

function slot(locale: Locale, id: string, filename: string, label: string, alt: string, ratio: string, format: string): CorporateMediaSlot {
  return {
    id, src: "/images/corporate/" + filename + ".webp", alt, ratio, format, tone: "olive",
    caption: ["ADC / " + label, locale === "ar" ? "صورة توضيحية" : "Illustrative image"],
    generated: true,
  };
}

export function getActivity(locale: Locale, slug: ActivitySlug) {
  const d = definitions[slug];
  const idx = String(activitySlugs.indexOf(slug) + 1).padStart(2, "0");
  const name = tr(locale, d.name);
  const lead = tr(locale, d.lead);
  const hero: AboutContent["hero"] = {
    chapter: idx + " — " + name, kicker: tr(locale, "Agricultural Development Company"),
    titleLines: d.title[locale], standfirst: lead,
    meta: [tr(locale, "Our Activities"), tr(locale, "From seed to world.")],
    figure: slot(locale, "ACT-" + idx + "-01", slug + "-hero", name, d.alt[locale], "21 / 9", "21:9"),
  };
  return {
    slug, name, lead, index: idx, hero,
    meta: { title: name + " | ADC", description: lead },
    figure: slot(locale, "ACT-" + idx + "-02", slug + "-detail", name, d.detailAlt[locale], slug === "agritech" ? "3 / 2" : "4 / 3", slug === "agritech" ? "3:2" : "4:3"),
    capabilities: d.capabilities.map(([title, description]) => ({ title: tr(locale, title), description: tr(locale, description) })),
  };
}

export function getActivities(locale: Locale) {
  const name = tr(locale, "Our Activities");
  const lead = aboutContent[locale].expertise.lead;
  const hero: AboutContent["hero"] = {
    chapter: "01 — " + name, kicker: tr(locale, "Agricultural Development Company"),
    titleLines: locale === "ar" ? ["الزراعة", "بمنظور متكامل"] : ["Agriculture.", "Connected."],
    standfirst: lead,
    meta: [name, tr(locale, "From seed to world.")],
    figure: slot(locale, "ACT-00-01", "activities-hero", name, locale === "ar" ? "مشهد توضيحي لأراضٍ زراعية" : "Illustrative agricultural landscape", "21 / 9", "21:9"),
  };
  const preview = {
    "farm-management": ["overview-farm", "صفوف قمح صغيرة في حقل محروث", "Young wheat rows in a cultivated field"],
    "agricultural-drones": ["overview-drones", "طائرة مسيّرة عند طرف حقل", "A survey drone at the edge of a field"],
    agritech: ["overview-agritech", "دفتر ميداني وأداة لقياس ظروف الزراعة", "Field notebook beside an agronomy instrument"],
    "export-supply": ["overview-export", "تمور محصودة في صينية خشبية", "Freshly harvested dates in a wooden tray"],
  } satisfies Record<ActivitySlug, [string, string, string]>;

  const items = activitySlugs.map((slug) => {
    const item = getActivity(locale, slug);
    const [file, ar, en] = preview[slug];
    return {
      ...item,
      preview: slot(locale, item.hero.figure.id, file, item.name, locale === "ar" ? ar : en, "5 / 3", "5:3"),
    };
  });

  return { name, hero, lead, meta: { title: name + " | ADC", description: lead }, items };
}
