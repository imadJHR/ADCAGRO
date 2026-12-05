import { tr, type Locale } from "@/lib/i18n";
import FarmContent from "./FarmContent";
import SceneVideo from "@/components/media/SceneVideo";
import { editorialLabel } from "@/lib/content/editorial-label";

export default function Farm({ locale }: { locale: Locale }) {
  return (
    <section
      id="farm-management"
      className="adc-farm"
    >
      <div className="adc-container adc-farm-inner">

        {/* Section identification */}

        <div className="adc-farm-top">
          <span className="adc-farm-eyebrow">{editorialLabel(tr(locale, "03 — Farm Management & Production"))}</span>
        </div>

        {/* Editorial heading */}

        <div className="adc-farm-heading">
          <h2 className="adc-farm-title">{tr(locale, "Growing with")}<span>{tr(locale, "purpose.")}</span>
          </h2>

          <p className="adc-farm-description">{tr(locale, "From land preparation to harvest, we combine agricultural expertise, resource management and technology to guide every stage of production.")}</p>
        </div>

        {/* Cinematic experience */}

        <SceneVideo scene="farm"
          src="/videos/farm/farm-scrub.mp4"
          poster="/images/farm/first-frame.webp"
        />

        {/* Agricultural operations */}

        <FarmContent locale={locale} />

      </div>
    </section>
  );
}
