
"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP, requestRefresh } from "@/lib/gsap";

// ========================================
// ADC — Configuration
// ========================================

const FRAME_DURATION = 1 / 30;
const SEEK_EPSILON = FRAME_DURATION / 2;

const isDev = process.env.NODE_ENV !== "production";

const MASK_END =
  "M 0,1 C 0,0.65 -0.25,0.10 -0.25,-0.25 C -0.25,-0.60 0.65,-0.25 1,-0.25 L 1,1.20 C 0.95,1.20 0.85,1.20 0.80,1.20 Z";

// ========================================
// ADC — Utilities
// ========================================

const clamp = (value: number) =>
  Math.max(0, Math.min(1, value));

// ========================================
// ADC — Optimized Video Scrubber
// ========================================

export function createVideoScrubber(
  video: HTMLVideoElement,
  preloadTarget?: Element,
  preloadMargin = "150% 0px",
  warmAtProgress = 0
) {
  let desiredProgress = 0;
  let rafId = 0;
  let cancelled = false;
  let attachedSource = false;
  let observer: IntersectionObserver | undefined;

  video.pause();

  // Deferred videos retain their poster until their scene approaches.
  const warm = () => {
    if (cancelled) return;
    const source = video.dataset.src;
    if (!source || video.hasAttribute("src")) return;

    attachedSource = true;
    video.preload = "auto";
    video.src = source;
    observer?.disconnect();
  };

  /*
    HAVE_METADATA (1) is enough to assign currentTime. Requiring
    HAVE_CURRENT_DATA (2) used to deadlock the scrubber when the
    browser dropped the buffer in the middle of a seek.
  */

  const canSeek = () =>
    video.readyState >= 1 &&
    Number.isFinite(video.duration) &&
    video.duration > 0;

  const getTargetTime = () => {
    const maxTime = Math.max(
      0,
      video.duration - FRAME_DURATION
    );

    return Math.min(maxTime, Math.round(desiredProgress * maxTime / FRAME_DURATION) * FRAME_DURATION);
  };

  const applySeek = () => {
    rafId = 0;

    if (cancelled || !canSeek()) return;

    if (video.seeking) return;

    const targetTime = getTargetTime();

    if (
      Math.abs(video.currentTime - targetTime) <
      SEEK_EPSILON
    ) {
      return;
    }

    video.currentTime = targetTime;
  };

  const scheduleSeek = () => {
    if (cancelled || rafId) return;

    rafId = requestAnimationFrame(applySeek);
  };

  const handleReady = () => {

    scheduleSeek();
  };

  const handleSeeked = () => {

    if (!canSeek()) return;

    if (
      Math.abs(video.currentTime - getTargetTime()) >=
      SEEK_EPSILON
    ) {
      scheduleSeek();
    }
  };

  const handleError = () => {
    if (isDev) {
      console.error(
        "[ADC] Video error:",
        video.currentSrc,
        video.error
      );
    }
  };

  video.addEventListener(
    "loadedmetadata",
    handleReady
  );

  video.addEventListener(
    "loadeddata",
    handleReady
  );

  video.addEventListener(
    "canplay",
    handleReady
  );

  video.addEventListener(
    "seeked",
    handleSeeked
  );

  video.addEventListener(
    "error",
    handleError
  );

  if (preloadTarget && video.dataset.src) {
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (window.scrollY > 8 && entries.some((entry) => entry.isIntersecting)) warm();
        },
        { rootMargin: preloadMargin, threshold: 0 }
      );
      observer.observe(preloadTarget);
    }
  }

  scheduleSeek();

  return {
    warm,

    render(progress: number) {
      const nextProgress = clamp(progress);
      if (desiredProgress === nextProgress) return;
      desiredProgress = nextProgress;
      if (desiredProgress > warmAtProgress) warm();
      scheduleSeek();
    },

    destroy() {
      cancelled = true;
      observer?.disconnect();

      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      video.removeEventListener(
        "loadedmetadata",
        handleReady
      );

      video.removeEventListener(
        "loadeddata",
        handleReady
      );

      video.removeEventListener(
        "canplay",
        handleReady
      );

      video.removeEventListener(
        "seeked",
        handleSeeked
      );

      video.removeEventListener(
        "error",
        handleError
      );

      if (attachedSource) {
        video.pause();
        video.removeAttribute("src");
        video.preload = "none";
        video.load();
      }
    },
  };
}

/** Scroll only changes the frame of the media that occupies this part of the page. */
function connectSceneVideo(visual: HTMLElement, video: HTMLVideoElement, start = "clamp(top 92%)") {
  const scrubber = createVideoScrubber(
    video,
    visual,
    '0px 0px ' + Math.round(window.innerHeight * 0.32) + 'px 0px'
  );
  const render = (trigger: ScrollTrigger) => {
    if ((window.scrollY > 8 && trigger.isActive) || video.hasAttribute("src")) {
      scrubber.render(trigger.progress);
    }
  };

  ScrollTrigger.create({
    trigger: visual,
    start,
    end: "clamp(bottom 12%)",
    onUpdate: render,
    onRefresh: render,
  });

  return scrubber.destroy;
}

export function useSceneScrub(
  visualRef: RefObject<HTMLElement | null>,
  videoRef: RefObject<HTMLVideoElement | null>,
  enabled: boolean,
) {
  useGSAP(() => {
    const visual = visualRef.current;
    const video = videoRef.current;
    if (!enabled || !visual || !video) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () =>
      connectSceneVideo(visual, video)
    );
    return () => media.revert();
  }, { scope: visualRef, dependencies: [enabled], revertOnUpdate: true });
}

/**
 * Only the opening seed scene has a sticky viewport. CSS reserves its scroll
 * range on the first paint, so restoring a URL or following a fragment never
 * depends on ScrollTrigger injecting a spacer.
 */
export function useVideoScrub(stageRef: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const stage = stageRef.current;
    const runway = stage?.querySelector<HTMLElement>(".adc-hero-runway");
    const seed = stage?.querySelector<HTMLVideoElement>(".adc-hero-video");
    const scene = stage?.querySelector<HTMLElement>(".adc-hero-scene");
    if (!stage || !runway || !seed || !scene) return;

    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      sticky: "(min-width: 1024px) and (min-height: 650px) and (hover: hover) and (pointer: fine)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;

      const scrubber = createVideoScrubber(seed, undefined, undefined, 0.025);
      const sticky = Boolean(conditions.sticky);
      const reveal = sticky ? gsap.timeline({ paused: true }) : null;

      if (sticky) {
        // The section itself leaves sticky normally. Hold its outgoing pixels
        // in the same coordinates as the incoming plate until the edge exits.
        gsap.to(".adc-hero-visual", {
          y: () => window.innerHeight,
          ease: "none",
          scrollTrigger: { trigger: runway, start: "bottom bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        });
      }

      reveal
        ?.to("#adc-hero-mask-path", { attr: { d: MASK_END }, duration: 0.78, ease: "power2.inOut" }, 0)
        .to(".adc-hero-intro", { autoAlpha: 0, y: -16, duration: 0.34, ease: "power2.out" }, 0.06)
        .to(".adc-hero-fullscreen-overlay", { autoAlpha: 1, duration: 0.43, ease: "power2.out" }, 0.22)
        .to(".adc-hero-fullscreen-copy", { autoAlpha: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0.44)
        .to(".adc-hero-fullscreen-copy", { autoAlpha: 0, duration: 0.12, ease: "none" }, 0.88);

      const render = (trigger: ScrollTrigger) => {
        // One scroll position drives the mask, titles and target video frame.
        reveal?.progress(trigger.progress);
        const videoProgress = sticky ? clamp(trigger.progress / 0.88) : trigger.progress;
        if ((window.scrollY > 8 && trigger.isActive) || seed.hasAttribute("src")) {
          scrubber.render(videoProgress);
        }
      };

      ScrollTrigger.create({
        trigger: sticky ? runway : scene,
        start: sticky ? "top top" : "clamp(top 72%)",
        end: sticky ? "bottom bottom" : "clamp(bottom 12%)",
        onUpdate: render,
        onRefresh: render,
      });

      const cleanups = [scrubber.destroy];
      for (const video of stage.querySelectorAll<HTMLVideoElement>(".adc-about-video, .adc-farm-video")) {
        const about = video.closest<HTMLElement>(".adc-about-visual");
        const visual = about ?? video.parentElement;
        if (!visual) continue;
        cleanups.push(connectSceneVideo(visual, video, sticky && about ? "top 82%" : undefined));

        if (sticky && about && video.parentElement) {
          // About opens on the same seedling as the last Hero frame. Keep the
          // incoming image in viewport coordinates while its section enters.
          gsap.fromTo(video.parentElement, { y: () => -window.innerHeight }, {
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: about, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
          });
        }
      }

      requestRefresh();
      return () => cleanups.forEach((destroy) => destroy());
    });

    return () => media.revert();
  }, { scope: stageRef });
}
