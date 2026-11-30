import { tr, type Locale } from "@/lib/i18n";
import DronesContent from "./DronesContent";
import DronesVideo from "./DronesVideo";

export default function Drones({ locale }: { locale: Locale }) {
  return (
    <section
      id="agricultural-drones"
      className="adc-drones"
    >
      <div className="adc-container adc-drones-inner">

        {/* Section identification */}

        <div className="adc-drones-top">
          <span className="adc-drones-eyebrow">{tr(locale, "04 — Agricultural Drones")}</span>

          <div
            className="adc-drones-chapter"
            aria-hidden="true"
          >
            <span>04</span>
            <span className="adc-drones-chapter-line" />
            <span>09</span>
          </div>
        </div>

        {/* Editorial heading */}

        <div className="adc-drones-heading">
          <h2 className="adc-drones-title">{tr(locale, "Precision")}<span>{tr(locale, "from above.")}</span>
          </h2>

          <p className="adc-drones-description">{tr(locale, "Bringing a new perspective to agriculture through aerial technology, targeted operations and intelligent field monitoring.")}</p>
        </div>

        {/* Cinematic experience */}

        <DronesVideo locale={locale}
          src="/videos/drones/drone-scrub.mp4"
          poster="/images/drones/first-frame.webp"
        />

        {/* Technical capabilities */}

        <DronesContent locale={locale} />

        {/* Section footer */}

        <div className="adc-drones-footer">
          <span>{tr(locale, "Technology in service of agriculture.")}</span>

          <span>{tr(locale, "ADC / Aerial Systems")}</span>
        </div>

      </div>
    </section>
  );
}
