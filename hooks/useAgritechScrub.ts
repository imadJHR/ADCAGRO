"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { createVideoScrubber } from "@/hooks/useVideoScrub";

export function useAgritechScrub(
  visualRef: RefObject<HTMLDivElement | null>,
  videoRef: RefObject<HTMLVideoElement | null>,
  enabled: boolean
) {
  useGSAP(() => {
    const visual = visualRef.current;
    const video = videoRef.current;
    if (!visual || !video || !enabled) return;

    const section = visual.closest<HTMLElement>(".adc-agritech");
    const grid = section?.querySelector<HTMLElement>(".adc-agritech-grid");
    const capabilities = section?.querySelectorAll<HTMLElement>(".adc-agritech-capability");
    if (!section || !grid || !capabilities) return;

    const media = gsap.matchMedia();
    media.add({
      desktop: "(min-width: 1024px) and (min-height: 650px)",
      all: "all",
      reducedMotion: "(prefers-reduced-motion: reduce)",
    }, (context) => {
      video.pause();
      if (context.conditions?.reducedMotion) return;

      const scrubber = createVideoScrubber(video, section);
      let local: ReturnType<typeof gsap.context> | undefined;
      let cancelled = false;
      let resizeTimer: number | undefined;

      const configure = () => {
        if (cancelled) return;
        // Remove the old pin before measuring the natural grid.
        local?.revert();

        const canPin = Boolean(context.conditions?.desktop) &&
          grid.getBoundingClientRect().height <= window.innerHeight - 32;
        console.table({
          desktop: context.conditions?.desktop,
          viewportHeight: window.innerHeight,
          gridHeight: grid.getBoundingClientRect().height,
          canPin,
          videoDuration: video.duration,
          videoReadyState: video.readyState,
        });

        local = gsap.context(() => {
          const timeline = gsap.timeline({
            paused: true,
            defaults: { ease: "power2.out" },
          });

          if (canPin) {
            gsap.set(capabilities, { autoAlpha: 0, y: 25 });
            capabilities.forEach((item, index) => {
              timeline.to(item, {
                autoAlpha: 1,
                y: 0,
                duration: 0.18,
              }, 0.08 + index * 0.27);
            });
          }

          const render = (progress: number) => {
            const p = gsap.utils.clamp(0, 1, progress);
            const videoProgress = canPin
              ? gsap.utils.clamp(0, 1, (p - 0.08) / 0.8)
              : p;

            scrubber.render(videoProgress);
            if (canPin) timeline.time(Math.min(p, timeline.duration()), true);
          };

          const trigger = ScrollTrigger.create({
            id: "adc-agritech-cinematic",
            trigger: canPin ? grid : visual,
            start: canPin ? "center center" : "top 85%",
            end: canPin ? () => `+=${window.innerHeight * 4}` : "clamp(bottom 15%)",
            pin: canPin ? grid : false,
            pinSpacing: canPin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            markers: false,
            onUpdate: (self) => render(self.progress),
            onRefresh: (self) => render(self.progress),
          });

          render(trigger.progress);
        }, section);

        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      };

      const scheduleConfigure = () => {
        if (cancelled) return;
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(configure, 180);
      };

      configure();
      window.addEventListener("resize", scheduleConfigure);
      void document.fonts.ready.then(scheduleConfigure);

      return () => {
        cancelled = true;
        window.removeEventListener("resize", scheduleConfigure);
        window.clearTimeout(resizeTimer);
        local?.revert();
        scrubber.destroy();
      };
    });

    return () => media.revert();
  }, {
    scope: visualRef,
    dependencies: [enabled],
    revertOnUpdate: true,
  });
}
