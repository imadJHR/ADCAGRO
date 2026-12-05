import type { Locale } from "@/lib/i18n";
import AboutContent from "./AboutContent";
import AboutVideo from "./AboutVideo";

export default function About({ locale }: { locale: Locale }) {
  return (
    <section id="about" className="adc-about">

      {/* Cinematic background */}

      <AboutVideo
        src="/videos/about/agriculture-scrub.mp4"
      />

      {/* Editorial content */}

      <div className="adc-container adc-about-inner">
        <AboutContent locale={locale} />
      </div>

    </section>
  );
}
