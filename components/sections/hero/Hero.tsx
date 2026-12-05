import CinematicStage from "@/components/layout/CinematicStage";
import { tr, type Locale } from "@/lib/i18n";

import HeroContent from "./HeroContent";
import HeroMask from "./HeroMask";
import HeroVideo from "./HeroVideo";

import About from "../about/About";
import Farm from "../farm/Farm";

export default function Hero({ locale }: { locale: Locale }) {
  return (
    <CinematicStage>
      <div id="home" className="adc-hero-runway">
        <section className="adc-hero" aria-label={tr(locale, "Home")}>
          <div className="adc-container adc-hero-content">
            <HeroContent locale={locale} />
          </div>

          <div className="adc-hero-scene">
            <HeroMask>
              <HeroVideo src="/videos/hero/germination-scrub.mp4" />
            </HeroMask>
          </div>

          <div className="adc-hero-fullscreen-overlay" aria-hidden="true" />
          <div className="adc-hero-fullscreen-copy">
            <h2 className="adc-hero-fullscreen-title">
              {tr(locale, "It begins with")}<br />
              <span>{tr(locale, "a single seed.")}</span>
            </h2>
            <p className="adc-hero-fullscreen-text">
              {tr(locale, "From the first stage of growth, we cultivate agricultural potential through expertise, technology and a global vision.")}
            </p>
          </div>
        </section>
      </div>

      <About locale={locale} />
      <Farm locale={locale} />
    </CinematicStage>
  );
}
