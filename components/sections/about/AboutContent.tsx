import { tr, type Locale } from "@/lib/i18n";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { activityPath, activitySlugs } from "@/lib/content/corporate-routes";
import { editorialLabel } from "@/lib/content/editorial-label";

const activities = [
  "Farm Management & Production",
  "Agricultural Drones",
  "Agritech & Filahi",
  "Export & Supply Chain",
];

export default function AboutContent({ locale }: { locale: Locale }) {
  return (
    <div className="adc-about-content">

      <div className="adc-about-intro">
        <span className="adc-about-eyebrow">{editorialLabel(tr(locale, "02 — Who we are"))}</span>

        <h2 className="adc-about-title">{tr(locale, "Agriculture.")}<span>{tr(locale, "Connected.")}</span>
        </h2>

        <p className="adc-about-description">{tr(locale, "We connect agricultural production, precision technology and global markets into one integrated ecosystem.")}</p>
      </div>

      <div className="adc-about-activities" id="activities">

        <span className="adc-about-activities-label">{tr(locale, "Our fields of expertise")}</span>

        {activities.map((activity, index) => (
          <Link
            key={activity}
            href={activityPath(locale, activitySlugs[index])}
            prefetch={false}
            className="adc-about-activity adc-about-activity-link"
          >
            <h3>{tr(locale, activity)}</h3>

            <ArrowUpRight
              size={22}
              strokeWidth={1.4}
              aria-hidden="true"
            />
          </Link>
        ))}

      </div>
    </div>
  );
}
