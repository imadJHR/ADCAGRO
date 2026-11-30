
"use client";

import type { RefObject } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

import { createVideoScrubber } from "@/hooks/useVideoScrub";

export function useAgritechScrub(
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
        visual.closest<HTMLElement>(".adc-agritech");

      if (!section) return;

      const grid = section.querySelector<HTMLElement>(
        ".adc-agritech-grid"
      );

      const capabilities =
        section.querySelectorAll<HTMLElement>(
          ".adc-agritech-capability"
        );

      if (!grid) return;

      const media = gsap.matchMedia();

      media.add(
        {
          desktop:
            "(min-width: 1024px) and (min-height: 650px)",

          all: "all",

          reducedMotion:
            "(prefers-reduced-motion: reduce)",
        },

        (context) => {
          const { desktop, reducedMotion } =
            context.conditions!;

          video.pause();

          if (reducedMotion) return;

          const scrubber = createVideoScrubber(video);

          let cancelled = false;

          // Prevent pinning when the content is
          // taller than the available viewport.

          const canPin =
            Boolean(desktop) &&
            grid.getBoundingClientRect().height <=
              window.innerHeight - 32;

          // ========================================
          // 01 — Agricultural intelligence timeline
          // ========================================

          const timeline = gsap.timeline({
            paused: true,
            defaults: {
              ease: "power2.out",
            },
          });

          if (canPin) {
            gsap.set(capabilities, {
              autoAlpha: 0,
              y: 25,
            });

            capabilities.forEach((item, index) => {
              timeline.to(
                item,
                {
                  autoAlpha: 1,
                  y: 0,
                  duration: 0.18,
                },
                0.08 + index * 0.27
              );
            });
          }

          // ========================================
          // 02 — Master render
          // ========================================

          const render = (progress: number) => {
            const p = gsap.utils.clamp(
              0,
              1,
              progress
            );

            scrubber.render(p);

            if (canPin) {
              timeline.time(
                Math.min(p, timeline.duration()),
                true
              );
            }
          };

          // ========================================
          // 03 — ScrollTrigger
          // ========================================

          const trigger = ScrollTrigger.create({
            id: "adc-agritech-cinematic",

            trigger: canPin ? grid : visual,

            start: canPin
              ? "center center"
              : "top 85%",

            end: canPin
              ? () => `+=${window.innerHeight * 2.4}`
              : "clamp(bottom 15%)",

            pin: canPin ? grid : false,

            pinSpacing: canPin,

            anticipatePin: 1,

            invalidateOnRefresh: true,

            markers: false,

            onUpdate: (self) => {
              render(self.progress);
            },

            onRefresh: (self) => {
              render(self.progress);
            },
          });

          render(trigger.progress);

          // ========================================
          // 04 — Refresh after layout stabilization
          // ========================================

          ScrollTrigger.sort();
          ScrollTrigger.refresh();

          void document.fonts.ready.then(() => {
            if (!cancelled) {
              ScrollTrigger.sort();
              ScrollTrigger.refresh();
            }
          });

          // ========================================
          // 05 — Cleanup
          // ========================================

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
