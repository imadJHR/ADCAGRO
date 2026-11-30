
"use client";

import { useRef } from "react";

import HeroContent from "./HeroContent";
import HeroMask from "./HeroMask";
import HeroVideo from "./HeroVideo";
import HeroProgress from "./HeroProgress";

import About from "../about/About";
import Farm from "../farm/Farm";

import { useVideoScrub } from "@/hooks/useVideoScrub";

export default function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);

  useVideoScrub(stageRef);

  return (
    <div
      ref={stageRef}
      className="adc-story-stage"
    >
      <section id="home" className="adc-hero">
        <div
          className="
            adc-container
            adc-hero-content
            relative z-10
            flex flex-col
            pb-6
            pt-[calc(var(--header-height)+40px)]
            lg:min-h-svh
            lg:justify-center
            lg:pb-12
          "
        >
          <HeroContent />
        </div>

        <HeroMask>
          <HeroVideo
            src="/videos/hero/germination-scrub.mp4"
            poster="/images/hero/first-frame.png"
          />
        </HeroMask>

        <div
          className="adc-hero-fullscreen-overlay"
          aria-hidden="true"
        />

        <div className="adc-hero-fullscreen-copy">
          <span className="adc-hero-fullscreen-eyebrow">
            01 — The Origin
          </span>

          <h2 className="adc-hero-fullscreen-title">
            It begins with
            <br />
            <span>a single seed.</span>
          </h2>

          <p className="adc-hero-fullscreen-text">
            From the first stage of growth, we cultivate
            agricultural potential through expertise,
            technology and a global vision.
          </p>
        </div>

        <HeroProgress />
      </section>

      <About />

      <Farm />
    </div>
  );
}
