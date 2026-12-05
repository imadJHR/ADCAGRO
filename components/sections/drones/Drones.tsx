import { tr, type Locale } from "@/lib/i18n";
import DronesContent from "./DronesContent";
import SceneVideo from "@/components/media/SceneVideo";
import { editorialLabel } from "@/lib/content/editorial-label";

export default function Drones({ locale }: { locale: Locale }) {
  return (
    <section
      id="agricultural-drones"
      className="adc-drones"
    >
      <div className="adc-container adc-drones-inner">

        {/* Section identification */}

        <div className="adc-drones-top">
          <span className="adc-drones-eyebrow">{editorialLabel(tr(locale, "04 — Agricultural Drones"))}</span>
        </div>

        {/* Editorial heading */}

        <div className="adc-drones-heading">
          <h2 className="adc-drones-title">{tr(locale, "Precision")}<span>{tr(locale, "from above.")}</span>
          </h2>

          <p className="adc-drones-description">{tr(locale, "Bringing a new perspective to agriculture through aerial technology, targeted operations and intelligent field monitoring.")}</p>
        </div>

        {/* Cinematic experience */}

        <SceneVideo scene="drones"
          src="/videos/drones/drone-scrub.mp4"
          poster="/images/drones/first-frame.webp"
        />

        {/* Technical capabilities */}

        <DronesContent locale={locale} />

      </div>
    </section>
  );
}
