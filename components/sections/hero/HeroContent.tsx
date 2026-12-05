import { tr, type Locale } from "@/lib/i18n";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { corporatePath } from "@/lib/content/corporate-routes";

export default function HeroContent({ locale }: { locale: Locale }) {
  return (
    <div className="adc-hero-intro relative z-20 flex flex-col items-start">
      
      {/* Eyebrow */}
      <div className="adc-hero-eyebrow flex flex-wrap items-center font-semibold uppercase">
        <span>{tr(locale, "Agriculture")}</span>

        <span className="size-1 rounded-full bg-adc-olive" />

        <span>{tr(locale, "Technology")}</span>

        <span className="size-1 rounded-full bg-adc-olive" />

        <span>{tr(locale, "Global Markets")}</span>
      </div>

      {/* Main heading */}
      <h1 className="adc-hero-title">
        {locale === "ar" ? (
          <>
            <span className="block">من <span className="text-adc-olive">البذرة</span></span>
            <span className="block">إلى العالم.</span>
          </>
        ) : (
          <>
            <span className="block">From</span>
            <span className="block whitespace-nowrap"><span className="text-adc-olive">Seed</span> to</span>
            <span className="block">World.</span>
          </>
        )}
      </h1>

      {/* Description */}
      <p className="adc-hero-description font-medium tracking-tight">{tr(locale, "We develop integrated agricultural solutions that grow value from the land to global markets.")}</p>

      {/* Actions */}
      <div className="adc-hero-actions flex flex-wrap items-center">

        <Link href={corporatePath(locale, "/activities")} prefetch={false} className="adc-entry-action">
          {tr(locale, "Our Activities")}<ArrowRight size={18} aria-hidden="true" />
        </Link>
        <a href="#about" className="adc-discover-link flex items-center gap-3 text-sm font-semibold">
          {tr(locale, "Discover ADC")}
        </a>

      </div>
    </div>
  );
}
