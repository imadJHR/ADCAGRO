
"use client";

import type { RefObject } from "react";

import { gsap, ScrollTrigger, useGSAP, requestRefresh } from "@/lib/gsap";
import { createVideoScrubber } from "@/hooks/useVideoScrub";

export function useDroneScrub(
  visualRef: RefObject<HTMLDivElement | null>,
  videoRef: RefObject<HTMLVideoElement | null>,
  enabled: boolean
) {
  useGSAP(
    () => {
      const visual = visualRef.current;
      const video = videoRef.current;

      if (!visual || !video || !enabled) return;

      const section =
        visual.closest<HTMLElement>(".adc-drones");

      if (!section) return;

      const top = section.querySelector(".adc-drones-top");

      const title = section.querySelector(".adc-drones-title");

      const description = section.querySelector(
        ".adc-drones-description"
      );

      const capabilities = section.querySelectorAll(
        ".adc-drones-capability"
      );

      const footer = section.querySelector(
        ".adc-drones-footer"
      );

      const media = gsap.matchMedia();

      media.add(
        {
          desktop:
            "(min-width: 1024px) and (min-height: 600px)",
          all: "all",
          reducedMotion:
            "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reducedMotion } =
            context.conditions!;

          video.pause();

          if (reducedMotion) return;

          const scrubber = createVideoScrubber(
            video,
            visual,
            `0px 0px ${Math.round(window.innerHeight * 0.6)}px 0px`
          );

          // ========================================
          // 01 — Chapter identification
          // ========================================

          if (top) {
            gsap.fromTo(
              top,
              {
                autoAlpha: 0,
                y: 20,
              },
              {
                autoAlpha: 1,
                y: 0,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: top,
                  start: "top 95%",
                  end: "top 75%",
                  scrub: true,
                },
              }
            );
          }

          // ========================================
          // 02 — Editorial title
          // ========================================

          if (title) {
            gsap.fromTo(
              title,
              {
                autoAlpha: 0,
                y: 60,
                clipPath: "inset(0 0 100% 0)",
              },
              {
                autoAlpha: 1,
                y: 0,
                clipPath: "inset(0 0 0% 0)",
                ease: "power3.out",
                scrollTrigger: {
                  trigger: title,
                  start: "top 95%",
                  end: "top 55%",
                  scrub: true,
                },
              }
            );
          }

          // ========================================
          // 03 — Description
          // ========================================

          if (description) {
            gsap.fromTo(
              description,
              {
                autoAlpha: 0,
                y: 30,
              },
              {
                autoAlpha: 1,
                y: 0,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: description,
                  start: "top 90%",
                  end: "top 65%",
                  scrub: true,
                },
              }
            );
          }

          // ========================================
          // 04 — Cinematic drone video
          // ========================================

          const trigger = ScrollTrigger.create({
            id: "adc-drone-cinematic",

            trigger: visual,

            start: desktop
              ? "center center"
              : "top 85%",

            end: desktop
              ? () => `+=${window.innerHeight * 2}`
              : "bottom 15%",

            pin: Boolean(desktop),

            pinSpacing: Boolean(desktop),

            anticipatePin: 1,

            invalidateOnRefresh: true,

            markers: false,

            onUpdate: (self) => {
              scrubber.render(self.progress);
            },

            onRefresh: (self) => {
              scrubber.render(self.progress);
            },
          });

          scrubber.render(trigger.progress);

          // ========================================
          // 05 — Agricultural capabilities
          // ========================================

          capabilities.forEach((capability) => {
            gsap.fromTo(
              capability,
              {
                autoAlpha: 0,
                y: 35,
              },
              {
                autoAlpha: 1,
                y: 0,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: capability,
                  start: "top 95%",
                  end: "top 70%",
                  scrub: true,
                },
              }
            );
          });

          // ========================================
          // 06 — Section footer
          // ========================================

          if (footer) {
            gsap.fromTo(
              footer,
              {
                opacity: 0,
                y: 15,
              },
              {
                opacity: 1,
                y: 0,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: footer,
                  start: "top 100%",
                  end: "top 88%",
                  scrub: true,
                },
              }
            );
          }

          ScrollTrigger.sort();
          requestRefresh();

          let cancelled = false;
          void document.fonts.ready.then(() => {
            if (!cancelled) requestRefresh();
          });

          return () => {
            cancelled = true;
            scrubber.destroy();
          };
        }
      );

      return () => media.revert();
    },
    {
      scope: visualRef,
      dependencies: [enabled],
      revertOnUpdate: true,
    }
  );
}
