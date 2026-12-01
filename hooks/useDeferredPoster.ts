"use client";

import { useEffect, type RefObject } from "react";

/*
 * Off-screen scenes keep their poster as data-poster until the scene is
 * within reach of the viewport. Reduced motion and browsers without
 * IntersectionObserver keep the original eager behaviour.
 */
export function useDeferredPoster(
  videoRef: RefObject<HTMLVideoElement | null>
) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const poster = video.dataset.poster;
    if (!poster) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      video.poster = poster;
      return;
    }

    const margin = window.innerWidth >= 1024
      ? 1200
      : Math.round(window.innerHeight * 0.6);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          video.poster = poster;
          observer.disconnect();
        }
      },
      { rootMargin: `0px 0px ${margin}px 0px`, threshold: 0 }
    );

    observer.observe(video);

    return () => observer.disconnect();
  }, [videoRef]);
}
