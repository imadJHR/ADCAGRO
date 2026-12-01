"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/*
 * Shared corporate motion. One client island for the whole page:
 * - the hero headline rises line by line once, on load;
 * - marked blocks reveal on scroll (opacity + 26px rise, once);
 * - marked media drifts from a 1.05 scale to 1 while scrolling.
 *
 * Everything is skipped under prefers-reduced-motion, and the preference is
 * watched live through gsap.matchMedia so a change mid-page reverts cleanly.
 */
export default function CorporateMotion() {
  useEffect(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.9 },
      });

      intro
        .from(".adc-corp-hero-kicker", { autoAlpha: 0, y: 12, duration: 0.6 })
        .from(".adc-corp-hero-line > span", { yPercent: 112, stagger: 0.09 }, "-=0.3")
        .from(".adc-corp-hero-standfirst", { autoAlpha: 0, y: 16, duration: 0.7 }, "-=0.55");

      gsap.utils.toArray<HTMLElement>("[data-corp-reveal]").forEach((element) => {
        gsap.from(element, {
          autoAlpha: 0,
          y: 26,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 92%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-corp-media]").forEach((element) => {
        const image = element.querySelector("img");
        if (!image) return;

        gsap.fromTo(
          image,
          { scale: 1.05 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: element,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      });

      void document.fonts.ready.then(() => ScrollTrigger.refresh());
    });

    return () => media.revert();
  }, []);

  return null;
}
