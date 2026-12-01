import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { tr, type Locale } from "@/lib/i18n";
import { aboutContent, anchorHref } from "@/lib/content/about";
import { getActivities, getActivity } from "@/lib/content/activities";
import { activityPath, corporatePath, type ActivitySlug, type CorporateRoute } from "@/lib/content/corporate-routes";
import CorporateHeader from "./CorporateHeader";
import CorporateFooter from "./CorporateFooter";
import CorporateMotion from "./CorporateMotion";
import PageHero from "./PageHero";
import SectionHeader from "./SectionHeader";
import EditorialFigure from "./EditorialFigure";
import "./corporate.css";
import "./activities.css";

type Activity = ReturnType<typeof getActivity>;

function ActivityLink({ locale, item }: { locale: Locale; item: Activity }) {
  return <Link className="adc-act-link" href={activityPath(locale, item.slug)}>
    {locale === "ar" ? "استكشف المجال" : "Explore the activity"} <ArrowUpRight size={18} aria-hidden="true" />
  </Link>;
}

function Partnership({ locale }: { locale: Locale }) {
  const content = aboutContent[locale].partnership;
  return <section className="adc-corp-section adc-act-partnership" aria-labelledby="act-partnership">
    <div className="adc-corp-container adc-act-partnership-inner">
      <div data-corp-reveal>
        <p className="adc-corp-label">{content.kicker}</p>
        <h2 id="act-partnership" className="adc-corp-title">{content.title}</h2>
        <p>{content.text}</p>
      </div>
      <div className="adc-act-actions" data-corp-reveal>
        <Link href={anchorHref(locale, "#contact")} className="adc-corp-button">{content.primary.label}<ArrowUpRight size={18} aria-hidden="true" /></Link>
        <Link href={corporatePath(locale, "/about")} className="adc-act-link">{tr(locale, "About ADC")}<ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
    </div>
  </section>;
}

function Capabilities({ item, locale }: { item: Activity; locale: Locale }) {
  return <section className="adc-corp-section" aria-labelledby="act-capabilities">
    <div className="adc-corp-container">
      <div data-corp-reveal><SectionHeader id="act-capabilities" chapter={locale === "ar" ? "02 — مجالات العمل" : "02 — Expertise"} title={locale === "ar" ? "مجالات العمل" : "Fields of expertise"} /></div>
      <div className={"adc-act-capabilities adc-act-" + item.slug}>
        <EditorialFigure className="adc-act-detail-image" slot={item.figure} sizes="(max-width: 767px) 100vw, 48vw" />
        <ol className="adc-act-cap-list">
          {item.capabilities.map((cap, index) => <li key={cap.title} data-corp-reveal>
            <span className="adc-corp-label">{String(index + 1).padStart(2, "0")}</span>
            <h3>{cap.title}</h3><p>{cap.description}</p>
          </li>)}
        </ol>
      </div>
    </div>
  </section>;
}

export default function ActivitiesPage({ locale, slug }: { locale: Locale; slug?: ActivitySlug }) {
  const overview = getActivities(locale);
  const item = slug ? getActivity(locale, slug) : undefined;
  const route: CorporateRoute = slug ? `/activities/${slug}` : "/activities";
  return <div id="adc-corp-top" className="adc-corp-page adc-act-page">
    <a className="adc-corp-skip" href="#adc-corp-main">{aboutContent[locale].skip}</a>
    <CorporateHeader locale={locale} route={route} />
    <main id="adc-corp-main">
      <PageHero content={item?.hero ?? overview.hero} />
      {item ? <>
        <nav className="adc-corp-container adc-act-breadcrumb" aria-label={locale === "ar" ? "مسار التنقل" : "Breadcrumb"}>
          <Link href={corporatePath(locale, "/activities")}>{overview.name}</Link><span aria-hidden="true">/</span><span aria-current="page">{item.name}</span>
        </nav>
        <Capabilities item={item} locale={locale} />
        <section className="adc-corp-section adc-act-related" aria-labelledby="act-related">
          <div className="adc-corp-container">
            <SectionHeader id="act-related" chapter={locale === "ar" ? "03 — اكتشف المزيد" : "03 — Explore more"} title={locale === "ar" ? "مجالات عمل أخرى" : "Other activities"} />
            <div className="adc-act-related-grid">
              {overview.items.filter(other => other.slug !== item.slug).map(other => <Link key={other.slug} href={activityPath(locale, other.slug)} className="adc-act-related-link">
                <span className="adc-corp-label">{other.index}</span><h3>{other.name}</h3><ArrowUpRight size={20} aria-hidden="true" />
              </Link>)}
            </div>
          </div>
        </section>
      </> : <section className="adc-corp-section" aria-labelledby="act-overview">
        <div className="adc-corp-container">
          <SectionHeader id="act-overview" chapter={locale === "ar" ? "02 — مجالات العمل" : "02 — Expertise"} title={locale === "ar" ? "مجالات العمل" : "Fields of expertise"} />
          <div className="adc-act-overview">
            {overview.items.map((entry) => <article className="adc-act-entry" key={entry.slug}>
              <EditorialFigure slot={entry.hero.figure} sizes="(max-width: 767px) 100vw, 52vw" />
              <div className="adc-act-entry-copy" data-corp-reveal>
                <span className="adc-corp-label">{entry.index}</span>
                <h3>{entry.name}</h3><p>{entry.lead}</p><ActivityLink locale={locale} item={entry} />
              </div>
            </article>)}
          </div>
        </div>
      </section>}
      <Partnership locale={locale} />
    </main>
    <CorporateFooter locale={locale} />
    <CorporateMotion />
  </div>;
}
