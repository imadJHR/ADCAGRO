"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useRef } from "react";

import HeroContent from "./HeroContent";
import HeroMask from "./HeroMask";
import HeroVideo from "./HeroVideo";
import HeroProgress from "./HeroProgress";

import About from "../about/About";
import Farm from "../farm/Farm";

import { useVideoScrub } from "@/hooks/useVideoScrub";

export default function Hero({ locale }: { locale: Locale }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useVideoScrub(stageRef);

  return (
    <div
      ref={stageRef}
      className="adc-story-stage"
    >
      <section id="home" className="adc-hero">
        <div
          className="adc-container adc-hero-content"
        >
          <HeroContent locale={locale} />
        </div>

        <div className="adc-hero-scene">
          <HeroMask>
            <HeroVideo
              src="/videos/hero/germination-scrub.mp4"
              poster="/images/hero/first-frame.png"
            />
          </HeroMask>
          <HeroProgress locale={locale} />
        </div>

        <div
          className="adc-hero-fullscreen-overlay"
          aria-hidden="true"
        />

        <div className="adc-hero-fullscreen-copy">
          <span className="adc-hero-fullscreen-eyebrow">{tr(locale, "01 — The Origin")}</span>

          <h2 className="adc-hero-fullscreen-title">{tr(locale, "It begins with")}<br />
            <span>{tr(locale, "a single seed.")}</span>
          </h2>

          <p className="adc-hero-fullscreen-text">{tr(locale, "From the first stage of growth, we cultivate agricultural potential through expertise, technology and a global vision.")}</p>
        </div>

      </section>

      <About locale={locale} />

      <Farm locale={locale} />
    </div>
  );
}
