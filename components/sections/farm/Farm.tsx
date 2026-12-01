import { tr, type Locale } from "@/lib/i18n";
import FarmContent from "./FarmContent";
import FarmVideo from "./FarmVideo";

export default function Farm({ locale }: { locale: Locale }) {
  return (
    <section
      id="farm-management"
      className="adc-farm"
    >
      <div className="adc-container adc-farm-inner">

        {/* Section identification */}

        <div className="adc-farm-top">
          <span className="adc-farm-eyebrow">{tr(locale, "03 — Farm Management & Production")}</span>

          <div
            className="adc-farm-chapter"
            aria-hidden="true"
          >
            <span>03</span>
            <span className="adc-farm-chapter-line" />
            <span>09</span>
          </div>
        </div>

        {/* Editorial heading */}

        <div className="adc-farm-heading">
          <h2 className="adc-farm-title">{tr(locale, "Growing with")}<span>{tr(locale, "purpose.")}</span>
          </h2>

          <p className="adc-farm-description">{tr(locale, "From land preparation to harvest, we combine agricultural expertise, resource management and technology to guide every stage of production.")}</p>
        </div>

        {/* Cinematic experience */}

        <FarmVideo locale={locale}
          src="/videos/farm/farm-scrub.mp4"
          poster="/images/farm/first-frame.webp"
        />

        {/* Reserved slot for the cinematic video window */}

        <div
          className="adc-farm-visual-space"
          aria-hidden="true"
        />

        {/* Agricultural operations */}

        <FarmContent locale={locale} />

        {/* Editorial footer */}

        <div className="adc-farm-footer">
          <span>{tr(locale, "Rooted in nature.")}</span>

          <span>{tr(locale, "Driven by expertise.")}</span>
        </div>

      </div>
    </section>
  );
}
