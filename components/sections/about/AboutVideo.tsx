
"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(QUERY);

  media.addEventListener("change", callback);

  return () => {
    media.removeEventListener("change", callback);
  };
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  return true;
}

interface AboutVideoProps {
  src: string;
  poster: string;
}

export default function AboutVideo({
  src,
  poster,
}: AboutVideoProps) {
  const reducedMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return (
    <div
      className="adc-about-visual"
      aria-hidden="true"
    >
      <video
        className="adc-about-video"
        src={reducedMotion ? undefined : src}
        poster={poster}
        muted
        playsInline
        preload={reducedMotion ? "none" : "auto"}
        autoPlay={false}
        controls={false}
        disablePictureInPicture
      />

      <div className="adc-about-overlay" />
    </div>
  );
}
