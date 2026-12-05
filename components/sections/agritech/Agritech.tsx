import { tr, type Locale } from "@/lib/i18n";
import AgritechContent from "./AgritechContent";
import SceneVideo from "@/components/media/SceneVideo";
import { editorialLabel } from "@/lib/content/editorial-label";

export default function Agritech({ locale }: { locale: Locale }) {
  return (
    <section
      id="agritech"
      className="adc-agritech"
    >
      <div className="adc-container adc-agritech-inner">

        {/* Chapter identification */}

        <div className="adc-agritech-top">
          <span className="adc-agritech-eyebrow">{editorialLabel(tr(locale, "05 — Agritech & Filahi"))}</span>
        </div>

        {/* Asymmetric editorial composition */}

        <div className="adc-agritech-grid">

          <div className="adc-agritech-copy">

            <div className="adc-agritech-heading">
              <h2 className="adc-agritech-title">{tr(locale, "Intelligence")}<br />{tr(locale, "rooted in")}<span>{tr(locale, "nature.")}</span>
              </h2>

              <p className="adc-agritech-description">{tr(locale, "Connecting agricultural expertise with digital technology to better understand the land and support informed decisions.")}</p>
            </div>

            <AgritechContent locale={locale} />

          </div>

          <div className="adc-agritech-media">
            <SceneVideo
              scene="agritech"
              src="/videos/agritech/agritech-scrub.mp4"
              poster="/images/agritech/first-frame.avif"
            />
          </div>

        </div>

      </div>
    </section>
  );
}
