
"use client";

import type { RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP, requestRefresh } from "@/lib/gsap";

// ========================================
// ADC — Configuration
// ========================================

const FRAME_DURATION = 1 / 30;
const SEEK_EPSILON = FRAME_DURATION / 2;

const CINEMATIC_DISTANCE = 9;
const ABOUT_HOLD_DISTANCE = 1.2;
const ABOUT_HOLD_POINT = 0.66;

const DESKTOP_DISTANCE =
  CINEMATIC_DISTANCE + ABOUT_HOLD_DISTANCE;

const MOBILE_DISTANCE = 1.2;

const isDev = process.env.NODE_ENV !== "production";

const MASK_END =
  "M 0,1 C 0,0.65 -0.25,0.10 -0.25,-0.25 C -0.25,-0.60 0.65,-0.25 1,-0.25 L 1,1.20 C 0.95,1.20 0.85,1.20 0.80,1.20 Z";

// ========================================
// ADC — Utilities
// ========================================

const clamp = (value: number) =>
  Math.max(0, Math.min(1, value));

const range = (
  progress: number,
  start: number,
  end: number
) => clamp((progress - start) / (end - start));

const mapCinematicProgress = (progress: number) => {
  const distance = clamp(progress) * DESKTOP_DISTANCE;

  const holdStart =
    CINEMATIC_DISTANCE * ABOUT_HOLD_POINT;

  const holdEnd =
    holdStart + ABOUT_HOLD_DISTANCE;

  if (distance < holdStart) {
    return clamp(distance / CINEMATIC_DISTANCE);
  }

  if (distance <= holdEnd) {
    return ABOUT_HOLD_POINT;
  }

  return clamp(
    (distance - ABOUT_HOLD_DISTANCE) /
    CINEMATIC_DISTANCE
  );
};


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
  let retryId = 0;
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

    return desiredProgress * maxTime;
  };

  const clearRetry = () => {
    if (!retryId) return;

    window.clearTimeout(retryId);

    retryId = 0;
  };

  const scheduleRetry = () => {
    if (cancelled || retryId) return;

    /*
      Safety net: some browsers abort a seek without firing "seeked"
      when the scroll changes while the seek is in flight. Retry
      shortly after so the video always lands on the latest frame.
    */

    retryId = window.setTimeout(() => {
      retryId = 0;

      scheduleSeek();
    }, 300);
  };

  const applySeek = () => {
    rafId = 0;

    if (cancelled || !canSeek()) return;

    if (video.seeking) {
      scheduleRetry();

      return;
    }

    const targetTime = getTargetTime();

    if (
      Math.abs(video.currentTime - targetTime) <
      SEEK_EPSILON
    ) {
      return;
    }

    video.currentTime = targetTime;

    scheduleRetry();
  };

  const scheduleSeek = () => {
    if (cancelled || rafId) return;

    rafId = requestAnimationFrame(applySeek);
  };

  const handleReady = () => {
    clearRetry();

    scheduleSeek();
  };

  const handleSeeked = () => {
    clearRetry();

    if (!canSeek()) return;

    if (
      Math.abs(video.currentTime - getTargetTime()) >=
      SEEK_EPSILON
    ) {
      scheduleSeek();
    }
  };

  const handleStalled = () => {
    scheduleRetry();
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
    "stalled",
    handleStalled
  );

  video.addEventListener(
    "error",
    handleError
  );

  if (preloadTarget && video.dataset.src) {
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) warm();
        },
        { rootMargin: preloadMargin, threshold: 0 }
      );
      observer.observe(preloadTarget);
    } else {
      warm();
    }
  }

  scheduleSeek();

  return {
    warm,

    render(progress: number) {
      desiredProgress = clamp(progress);
      if (desiredProgress > warmAtProgress) warm();
      scheduleSeek();
    },

    destroy() {
      cancelled = true;
      observer?.disconnect();

      clearRetry();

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
        "stalled",
        handleStalled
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

// ========================================
// ADC — Master Cinematic Engine
// ========================================

export function useVideoScrub(
  stageRef: RefObject<HTMLElement | null>
) {
  useGSAP(
    () => {
      const stage = stageRef.current;

      if (!stage) return;

      // ========================================
      // Elements
      // ========================================

      const hero =
        stage.querySelector<HTMLElement>(
          ".adc-hero"
        );

      const about =
        stage.querySelector<HTMLElement>(
          ".adc-about"
        );

      const heroVideo =
        stage.querySelector<HTMLVideoElement>(
          ".adc-hero-video"
        );

      const aboutVideo =
        stage.querySelector<HTMLVideoElement>(
          ".adc-about-video"
        );

      const visual =
        stage.querySelector<HTMLElement>(
          ".adc-hero-visual"
        );

      const heroScene =
        hero?.querySelector<HTMLElement>(".adc-hero-scene");

      const content =
        stage.querySelector<HTMLElement>(
          ".adc-hero-content"
        );

      const maskPath =
        stage.querySelector<SVGPathElement>(
          "#adc-hero-mask-path"
        );

      const fullscreenCopy =
        stage.querySelector<HTMLElement>(
          ".adc-hero-fullscreen-copy"
        );

      const fullscreenOverlay =
        stage.querySelector<HTMLElement>(
          ".adc-hero-fullscreen-overlay"
        );

      const aboutIntro =
        stage.querySelector<HTMLElement>(
          ".adc-about-intro"
        );

      const aboutOverlay =
        stage.querySelector<HTMLElement>(
          ".adc-about-overlay"
        );

      const aboutChapter =
        stage.querySelector<HTMLElement>(
          ".adc-about-chapter"
        );

      const activitiesLabel =
        stage.querySelector<HTMLElement>(
          ".adc-about-activities-label"
        );

      // ========================================
      // Farm elements
      // ========================================

      const farm =
        stage.querySelector<HTMLElement>(
          ".adc-farm"
        );

      const farmVideo =
        stage.querySelector<HTMLVideoElement>(
          ".adc-farm-video"
        );

      const farmVisual =
        stage.querySelector<HTMLElement>(
          ".adc-farm-visual"
        );

      const farmVisualSpace =
        stage.querySelector<HTMLElement>(
          ".adc-farm-visual-space"
        );

      const farmTop =
        stage.querySelector<HTMLElement>(
          ".adc-farm-top"
        );

      const farmHeading =
        stage.querySelector<HTMLElement>(
          ".adc-farm-heading"
        );

      const farmTitle =
        stage.querySelector<HTMLElement>(
          ".adc-farm-title"
        );

      const farmDescription =
        stage.querySelector<HTMLElement>(
          ".adc-farm-description"
        );

      const farmVideoOverlay =
        stage.querySelector<HTMLElement>(
          ".adc-farm-video-overlay"
        );

      const farmVideoCaption =
        stage.querySelector<HTMLElement>(
          ".adc-farm-video-caption"
        );

      const farmStages =
        stage.querySelector<HTMLElement>(
          ".adc-farm-stages"
        );

      const farmSteps =
        stage.querySelectorAll<HTMLElement>(
          ".adc-farm-step"
        );

      const farmFooter =
        stage.querySelector<HTMLElement>(
          ".adc-farm-footer"
        );

      const activityRows =
        stage.querySelectorAll<HTMLElement>(
          ".adc-about-activity"
        );

      const progressFill =
        stage.querySelector<HTMLElement>(
          ".adc-progress-fill"
        );

      if (
        !hero ||
        !about ||
        !heroVideo ||
        !aboutVideo ||
        !farm ||
        !farmVideo
      ) {
        if (isDev) {
          console.error(
            "[ADC] Cinematic elements missing"
          );
        }

        return;
      }

      const media = gsap.matchMedia();

      media.add(
        {
          desktop: "(min-width: 1024px) and (min-height: 650px)",
          compactMobile: "(max-width: 1023px)",
          heroScenePin: "(max-width: 1023px) and (min-height: 600px)",
          all: "all",
          reducedMotion:
            "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reducedMotion } =
            context.conditions!;

          // Accessibility

          if (reducedMotion) {
            heroVideo.pause();
            aboutVideo.pause();
            farmVideo.pause();

            return;
          }

          const heroScrub =
            createVideoScrubber(heroVideo);

          const aboutScrub =
            createVideoScrubber(
              aboutVideo,
              desktop || context.conditions?.compactMobile ? undefined : about,
              // Mobile: preload near the next chapter, not while the visitor
              // is still at the beginning. Pixel margin follows viewport height.
              `0px 0px ${Math.round(window.innerHeight * 0.2)}px 0px`,
              context.conditions?.compactMobile ? 0.2 : 0
            );

          const farmScrub =
            createVideoScrubber(farmVideo, desktop || context.conditions?.compactMobile ? undefined : farm);

          let cancelled = false;

          // ========================================
          // Desktop — Continuous cinematic stage
          // ========================================

          if (desktop) {
            stage.classList.add("is-cinematic");

            const geometryProperties = ["left", "top", "width", "height"] as const;
            const originalGeometry = geometryProperties.map((property) => ({
              property,
              value: farmVisual?.style.getPropertyValue(property) ?? "",
              priority: farmVisual?.style.getPropertyPriority(property) ?? "",
            }));

            gsap.set(heroVideo, {
              opacity: 1,
            });
            gsap.set(about, {
              autoAlpha: 0,
            });

            gsap.set(aboutVideo, {
              objectPosition: "65% center",
            });

            if (aboutOverlay) {
              gsap.set(aboutOverlay, {
                autoAlpha: 0,
              });
            }

            if (aboutIntro) {
              gsap.set(aboutIntro, {
                y: 60,
                autoAlpha: 0,
              });
            }

            if (aboutChapter) {
              gsap.set(aboutChapter, {
                autoAlpha: 0,
              });
            }

            if (activitiesLabel) {
              gsap.set(activitiesLabel, {
                autoAlpha: 0,
              });
            }

            gsap.set(activityRows, {
              y: 30,
              autoAlpha: 0,
            });

            // ========================================
            // Hero Timeline
            // ========================================

            const heroTimeline = gsap.timeline({
              paused: true,
              defaults: {
                ease: "none",
              },
            });

            if (visual) {
              heroTimeline.to(
                visual,
                {
                  width: "100%",
                  duration: 0.6,
                  ease: "power2.inOut",
                },
                0.15
              );
            }

            if (maskPath) {
              heroTimeline.to(
                maskPath,
                {
                  attr: {
                    d: MASK_END,
                  },
                  duration: 0.6,
                  ease: "power2.inOut",
                },
                0.15
              );
            }

            if (content) {
              heroTimeline.to(
                content,
                {
                  x: -100,
                  autoAlpha: 0,
                  duration: 0.35,
                  ease: "power2.inOut",
                },
                0.25
              );
            }

            if (fullscreenOverlay) {
              heroTimeline.to(
                fullscreenOverlay,
                {
                  autoAlpha: 1,
                  duration: 0.2,
                },
                0.75
              );
            }

            if (fullscreenCopy) {
              heroTimeline.to(
                fullscreenCopy,
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.22,
                  ease: "power3.out",
                },
                0.78
              );
            }

            if (fullscreenCopy) {
              heroTimeline.to(
                fullscreenCopy,
                {
                  autoAlpha: 0,
                  duration: 0.1 / 0.33,
                  ease: "power2.in",
                },
                1
              );
            }

            // ========================================
            // About Timeline
            // ========================================

            const aboutTimeline = gsap.timeline({
              paused: true,
              defaults: {
                ease: "none",
              },
            });

            // Seamless crossfade Hero -> About
            // 33% -> 40%

            aboutTimeline.to(
              about,
              {
                autoAlpha: 1,
                duration: 0.07,
                ease: "power1.inOut",
              },
              0.33
            );

            // Gradual camera framing

            aboutTimeline.to(
              aboutVideo,
              {
                objectPosition: "50% center",
                duration: 0.2,
              },
              0.4
            );

            // Reveal cinematic contrast

            if (aboutOverlay) {
              aboutTimeline.to(
                aboutOverlay,
                {
                  autoAlpha: 1,
                  duration: 0.15,
                  ease: "power2.out",
                },
                0.33
              );
            }

            // Reveal Agriculture. Connected.

            if (aboutIntro) {
              aboutTimeline.to(
                aboutIntro,
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.12,
                  ease: "power3.out",
                },
                0.45
              );
            }

            if (aboutChapter) {
              aboutTimeline.to(
                aboutChapter,
                {
                  autoAlpha: 1,
                  duration: 0.08,
                },
                0.47
              );
            }

            if (activitiesLabel) {
              aboutTimeline.to(
                activitiesLabel,
                {
                  autoAlpha: 1,
                  duration: 0.08,
                },
                0.49
              );
            }

            aboutTimeline.to(
              activityRows,
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.06,
                stagger: 0.02,
                ease: "power2.out",
              },
              0.51
            );

            // 1. Hold the last About frame, then fade its copy and
            //    overlay away. (66% -> 71%)

            if (aboutIntro) {
              aboutTimeline.to(
                aboutIntro,
                {
                  autoAlpha: 0,
                  duration: 0.05,
                  ease: "power2.in",
                },
                0.66
              );
            }

            if (aboutOverlay) {
              aboutTimeline.to(
                aboutOverlay,
                {
                  autoAlpha: 0,
                  duration: 0.05,
                  ease: "power2.in",
                },
                0.66
              );
            }

            if (aboutChapter) {
              aboutTimeline.to(
                aboutChapter,
                {
                  autoAlpha: 0,
                  duration: 0.05,
                },
                0.66
              );
            }

            if (activitiesLabel) {
              aboutTimeline.to(
                activitiesLabel,
                {
                  autoAlpha: 0,
                  duration: 0.05,
                },
                0.66
              );
            }

            aboutTimeline.to(
              activityRows,
              {
                autoAlpha: 0,
                duration: 0.05,
                ease: "power2.in",
              },
              0.66
            );

            // ========================================
            // Farm Timeline
            // ========================================

            if (farm) {
              gsap.set(farm, { autoAlpha: 0 });
            }

            if (farmTop) {
              gsap.set(farmTop, { autoAlpha: 0 });
            }

            if (farmHeading) {
              gsap.set(farmHeading, { autoAlpha: 0 });
            }

            if (farmTitle) {
              gsap.set(farmTitle, { y: 40, autoAlpha: 0 });
            }

            if (farmDescription) {
              gsap.set(farmDescription, { y: 20, autoAlpha: 0 });
            }

            if (farmStages) {
              gsap.set(farmStages, { autoAlpha: 0 });
            }

            if (farmSteps && farmSteps.length) {
              gsap.set(farmSteps, { y: 20, autoAlpha: 0 });
            }

            if (farmFooter) {
              gsap.set(farmFooter, { autoAlpha: 0 });
            }

            if (farmVideoOverlay) {
              gsap.set(farmVideoOverlay, { autoAlpha: 0 });
            }

            if (farmVideoCaption) {
              gsap.set(farmVideoCaption, { autoAlpha: 0 });
            }

            const farmTimeline = gsap.timeline({
              paused: true,
              defaults: {
                ease: "none",
              },
            });

            // 2. Crossfade About -> Farm fullscreen. (66% -> 72%)

            if (farm) {
              farmTimeline.to(
                farm,
                {
                  autoAlpha: 1,
                  duration: 0.06,
                  ease: "power1.inOut",
                },
                0.66
              );
            }

            if (farmVideoOverlay) {
              farmTimeline.to(
                farmVideoOverlay,
                {
                  autoAlpha: 1,
                  duration: 0.08,
                  ease: "power2.out",
                },
                0.67
              );
            }

            // 3. Dock the fullscreen video into the editorial
            //    window and reveal the heading. (88% -> 95%)

            if (farmTop) {
              farmTimeline.to(
                farmTop,
                {
                  autoAlpha: 1,
                  duration: 0.04,
                },
                0.87
              );
            }

            if (farmHeading) {
              farmTimeline.to(
                farmHeading,
                {
                  autoAlpha: 1,
                  duration: 0.04,
                },
                0.87
              );
            }

            if (farmTitle) {
              farmTimeline.to(
                farmTitle,
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.05,
                  ease: "power3.out",
                },
                0.875
              );
            }

            if (farmDescription) {
              farmTimeline.to(
                farmDescription,
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.05,
                  ease: "power2.out",
                },
                0.885
              );
            }

            if (farmVideoCaption) {
              farmTimeline.to(
                farmVideoCaption,
                {
                  autoAlpha: 1,
                  duration: 0.04,
                },
                0.88
              );
            }

            // 4. Production stages and footer. (95% -> 100%)

            if (farmStages) {
              farmTimeline.to(
                farmStages,
                {
                  autoAlpha: 1,
                  duration: 0.03,
                },
                0.95
              );
            }

            if (farmSteps && farmSteps.length) {
              farmTimeline.to(
                farmSteps,
                {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.03,
                  stagger: 0.008,
                  ease: "power2.out",
                },
                0.955
              );
            }

            if (farmFooter) {
              farmTimeline.to(
                farmFooter,
                {
                  autoAlpha: 1,
                  duration: 0.03,
                },
                0.97
              );
            }

            // ========================================
            // Farm visual geometry — fullscreen -> window
            // ========================================

            const farmGeometry = {
              x: 0,
              y: 0,
              width: 0,
              height: 0,
              viewportWidth: 0,
              viewportHeight: 0,
            };

            const measureFarmGeometry = () => {
              if (!farm || !farmVisualSpace) {
                return;
              }

              const farmRect =
                farm.getBoundingClientRect();

              const slotRect =
                farmVisualSpace.getBoundingClientRect();

              farmGeometry.x =
                slotRect.left - farmRect.left;

              farmGeometry.y =
                slotRect.top - farmRect.top;

              farmGeometry.width = slotRect.width;
              farmGeometry.height = slotRect.height;

              farmGeometry.viewportWidth = farmRect.width;
              farmGeometry.viewportHeight =
                window.innerHeight;
            };


            const renderFarmVisual = (progress: number) => {
              if (!farmVisual || !farmVisualSpace) {
                return;
              }

              // ADC — Progressive cinematic docking

              const t = range(progress, 0.82, 0.96);

              // Smoothstep interpolation

              const eased = t * t * (3 - 2 * t);

              const width = gsap.utils.interpolate(
                farmGeometry.viewportWidth,
                farmGeometry.width,
                eased
              );

              const height = gsap.utils.interpolate(
                farmGeometry.viewportHeight,
                farmGeometry.height,
                eased
              );

              const x = gsap.utils.interpolate(
                0,
                farmGeometry.x,
                eased
              );

              const y = gsap.utils.interpolate(
                0,
                farmGeometry.y,
                eased
              );

              farmVisual.style.left = `${x}px`;
              farmVisual.style.top = `${y}px`;
              farmVisual.style.width = `${width}px`;
              farmVisual.style.height = `${height}px`;
            };


            // ========================================
            // Master render
            // ========================================


            const render = (progress: number) => {
              const p = mapCinematicProgress(progress);

              // Chapter 01 — Hero
              const heroProgress = range(p, 0, 0.33);

              // Chapter 02 — About
              const aboutProgress = range(p, 0.4, 0.66);

              // Chapter 03 — Farm
              const farmProgress = range(p, 0.73, 1);

              // Synchronize timelines

              heroTimeline.time(
                Math.min(p / 0.33, heroTimeline.duration()),
                true
              );

              aboutTimeline.time(
                Math.min(p, aboutTimeline.duration()),
                true
              );

              farmTimeline.time(
                Math.min(p, farmTimeline.duration()),
                true
              );

              // Warm the next scene before its crossfade.
              if (p >= 0.16) aboutScrub.warm();
              if (p >= 0.48) farmScrub.warm();

              // Synchronize video frames

              heroScrub.render(heroProgress);
              aboutScrub.render(aboutProgress);
              farmScrub.render(farmProgress);

              // Farm cinematic geometry

              renderFarmVisual(p);

              // Hero progress indicator

              progressFill?.style.setProperty(
                "--progress",
                String(heroProgress)
              );
            };


            const master = ScrollTrigger.create({
              id: "adc-master-cinematic",

              trigger: stage,

              start: "top top",

              end: () =>
                `+=${window.innerHeight * DESKTOP_DISTANCE}`,

              pin: true,
              pinSpacing: true,

              anticipatePin: 1,

              invalidateOnRefresh: true,

              markers: false,

              onUpdate: (self) => {
                render(self.progress);
              },

              onRefresh: (self) => {
                measureFarmGeometry();
                render(self.progress);
              },
            });

            measureFarmGeometry();
            render(master.progress);

            // Overlapping chapters cannot use their raw DOM offsets.
            const navigateToChapter = (hash: string) => {
              let position: number;
              switch (hash) {
                case "#home":
                  position = 0;
                  break;
                case "#about":
                case "#activities":
                  position = (CINEMATIC_DISTANCE * ABOUT_HOLD_POINT +
                    ABOUT_HOLD_DISTANCE / 2) / DESKTOP_DISTANCE;
                  break;
                case "#farm-management":
                  position = 1;
                  break;
                default:
                  return false;
              }

              window.scrollTo({
                top: master.start + (master.end - master.start) * position,
                behavior: "auto",
              });
              ScrollTrigger.update();
              return true;
            };

            const handleChapterClick = (event: MouseEvent) => {
              if (event.defaultPrevented || event.button !== 0 ||
                  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

              const link = event.target instanceof Element
                ? event.target.closest<HTMLAnchorElement>("a[href^='#']")
                : null;
              const hash = link?.getAttribute("href");
              if (!hash || !navigateToChapter(hash)) return;

              event.preventDefault();
              if (window.location.hash !== hash) {
                window.history.pushState(null, "", hash);
              }
            };

            const handleHashChange = () => {
              navigateToChapter(window.location.hash);
            };

            document.addEventListener("click", handleChapterClick);
            window.addEventListener("hashchange", handleHashChange);
            const initialHashFrame = requestAnimationFrame(handleHashChange);

            void document.fonts.ready.then(() => {
              if (!cancelled) {
                requestRefresh();
              }
            });

            return () => {
              cancelled = true;

              heroScrub.destroy();
              aboutScrub.destroy();
              farmScrub.destroy();

              stage.classList.remove(
                "is-cinematic"
              );

              cancelAnimationFrame(initialHashFrame);
              document.removeEventListener("click", handleChapterClick);
              window.removeEventListener("hashchange", handleHashChange);

              if (farmVisual) {
                for (const { property, value, priority } of originalGeometry) {
                  if (value) farmVisual.style.setProperty(property, value, priority);
                  else farmVisual.style.removeProperty(property);
                }
              }

              progressFill?.style.removeProperty(
                "--progress"
              );
            };
          }

          // ========================================
          // Mobile — Independent video scrubbing
          // ========================================

          // On mobile/tablet, keep the visuals in normal flow. Pin spacers
          // formerly added up to 1.2 viewports per chapter, leaving large
          // empty areas around the smaller cinematic windows.
          const compactMobile = Boolean(context.conditions?.compactMobile);
          const scene = heroScene ?? hero;
          const pinHeroScene = Boolean(!compactMobile && context.conditions?.heroScenePin && heroScene);

          const renderMobileHero = (progress: number) => {
            heroScrub.render(progress);
            progressFill?.style.setProperty("--progress", String(progress));
          };

          const mobileHero = ScrollTrigger.create({
            id: "adc-mobile-hero",
            trigger: scene,
            start: pinHeroScene ? "center center" : compactMobile ? "clamp(top 60%)" : "top 90%",
            end: pinHeroScene
              ? () => `+=${window.innerHeight * MOBILE_DISTANCE}`
              : "bottom 10%",
            pin: pinHeroScene ? scene : false,
            pinSpacing: pinHeroScene,
            anticipatePin: pinHeroScene ? 1 : 0,
            invalidateOnRefresh: true,
            onUpdate: (self) => renderMobileHero(self.progress),
            onRefresh: (self) => renderMobileHero(self.progress),
          });

          renderMobileHero(mobileHero.progress);

          ScrollTrigger.create({
            id: "adc-mobile-about",

            trigger: about,

            start: compactMobile ? "clamp(top 85%)" : "bottom bottom",

            end: compactMobile ? "bottom 10%" : () =>
              `+=${window.innerHeight * MOBILE_DISTANCE}`,

            pin: !compactMobile,
            pinSpacing: !compactMobile,

            invalidateOnRefresh: true,

            onUpdate: (self) => {
              aboutScrub.render(self.progress);
            },

            onRefresh: (self) => {
              aboutScrub.render(self.progress);
            },
          });

          // Farm scrubs over its existing media window without reserving
          // an additional blank viewport on mobile.
          const farmScene = farmVisual ?? farm;
          const pinFarmScene = Boolean(!compactMobile && context.conditions?.heroScenePin && farmVisual);

          const mobileFarm = ScrollTrigger.create({
            id: "adc-mobile-farm",
            trigger: farmScene,
            start: pinFarmScene ? "center center" : compactMobile ? "clamp(top 85%)" : "top 90%",
            end: pinFarmScene
              ? () => `+=${window.innerHeight * MOBILE_DISTANCE}`
              : "bottom 10%",
            pin: pinFarmScene ? farmScene : false,
            pinSpacing: pinFarmScene,
            anticipatePin: pinFarmScene ? 1 : 0,
            invalidateOnRefresh: true,
            onUpdate: (self) => farmScrub.render(self.progress),
            onRefresh: (self) => farmScrub.render(self.progress),
          });

          farmScrub.render(mobileFarm.progress);

          void document.fonts.ready.then(() => {
            if (!cancelled) {
              requestRefresh();
            }
          });

          return () => {
            cancelled = true;

            heroScrub.destroy();
            aboutScrub.destroy();
            farmScrub.destroy();

            progressFill?.style.removeProperty(
              "--progress"
            );
          };
        }
      );

      return () => media.revert();
    },
    { scope: stageRef }
  );
}
