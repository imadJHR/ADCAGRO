"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Keeps the first-frame poster visible whenever the video cannot provide a
 * painted frame. Where supported, wait for the compositor to receive the
 * decoded frame. A seeked event alone does not establish that it is on screen.
 */
export function useVideoPoster(
  videoRef: RefObject<HTMLVideoElement | null>,
  reducedMotion: boolean
) {
  const [posterVisible, setPosterVisible] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let callback: number | undefined;
    let presentedTime: number | undefined;
    let visible = true;
    const supportsVideoFrame = typeof video.requestVideoFrameCallback === "function";

    const cancel = () => {
      if (callback === undefined) return;
      if (supportsVideoFrame) video.cancelVideoFrameCallback(callback);
      else cancelAnimationFrame(callback);
      callback = undefined;
    };
    const showPoster = () => {
      cancel();
      presentedTime = undefined;
      visible = true;
      setPosterVisible(true);
    };
    const reveal = () => {
      if (video.error || !video.getAttribute("src") || video.readyState < 2 || video.seeking) return false;
      if (supportsVideoFrame && (presentedTime === undefined || Math.abs(presentedTime - video.currentTime) > 1 / 30 + 0.001)) return false;
      cancel();
      visible = false;
      setPosterVisible(false);
      return true;
    };
    const watchFrame = () => {
      if (reducedMotion || !visible || !video.getAttribute("src")) return;
      if (supportsVideoFrame && reveal()) return;
      if (callback !== undefined) return;
      callback = supportsVideoFrame
        ? video.requestVideoFrameCallback((_, metadata) => {
          callback = undefined;
          presentedTime = metadata.mediaTime;
          if (!reveal()) watchFrame();
        })
        : requestAnimationFrame(() => {
          callback = undefined;
          reveal();
        });
    };
    const resetSource = () => {
      showPoster();
      watchFrame();
    };
    const showPosterIfNoFrame = () => {
      if (!video.currentSrc || video.error || video.readyState < 2) {
        showPoster();
      }
    };

    video.addEventListener("seeking", watchFrame);
    video.addEventListener("seeked", watchFrame);
    video.addEventListener("loadeddata", watchFrame);
    video.addEventListener("error", showPoster);
    video.addEventListener("emptied", showPoster);
    video.addEventListener("loadstart", resetSource);
    window.addEventListener("resize", showPosterIfNoFrame);
    window.addEventListener("orientationchange", showPosterIfNoFrame);

    if (reducedMotion) {
      showPoster();
      video.pause();
    }

    return () => {
      cancel();
      video.removeEventListener("seeking", watchFrame);
      video.removeEventListener("seeked", watchFrame);
      video.removeEventListener("loadeddata", watchFrame);
      video.removeEventListener("error", showPoster);
      video.removeEventListener("emptied", showPoster);
      video.removeEventListener("loadstart", resetSource);
      window.removeEventListener("resize", showPosterIfNoFrame);
      window.removeEventListener("orientationchange", showPosterIfNoFrame);
    };
  }, [videoRef, reducedMotion]);

  return posterVisible;
}
