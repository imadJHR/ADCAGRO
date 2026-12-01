"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Keeps the first-frame poster visible whenever the video cannot provide a
 * painted frame. The poster is hidden only after a seek has completed with at
 * least HAVE_CURRENT_DATA, so an error, emptied source, reload or breakpoint
 * teardown can never expose a black video surface.
 */
export function useVideoPoster(
  videoRef: RefObject<HTMLVideoElement | null>,
  reducedMotion: boolean
) {
  const [posterVisible, setPosterVisible] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let rafId = 0;

    const showPoster = () => setPosterVisible(true);
    const hidePosterWhenReady = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        if (!video.error && video.currentSrc && video.readyState >= 2) {
          setPosterVisible(false);
        } else {
          setPosterVisible(true);
        }
      });
    };
    const showPosterIfNoFrame = () => {
      if (!video.currentSrc || video.error || video.readyState < 2) {
        showPoster();
      }
    };

    video.addEventListener("seeked", hidePosterWhenReady);
    video.addEventListener("error", showPoster);
    video.addEventListener("emptied", showPoster);
    video.addEventListener("loadstart", showPoster);
    window.addEventListener("resize", showPosterIfNoFrame);
    window.addEventListener("orientationchange", showPosterIfNoFrame);

    if (reducedMotion) {
      showPoster();
      video.pause();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      video.removeEventListener("seeked", hidePosterWhenReady);
      video.removeEventListener("error", showPoster);
      video.removeEventListener("emptied", showPoster);
      video.removeEventListener("loadstart", showPoster);
      window.removeEventListener("resize", showPosterIfNoFrame);
      window.removeEventListener("orientationchange", showPosterIfNoFrame);
    };
  }, [videoRef, reducedMotion]);

  return posterVisible;
}
