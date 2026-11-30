"use client";

import { useSyncExternalStore } from "react";

interface HeroVideoProps {
  src: string;
  poster: string;
}

function subscribe(callback: () => void) {
  const mediaQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  mediaQuery.addEventListener("change", callback);

  return () => mediaQuery.removeEventListener("change", callback);
}

function getSnapshot() {
  return !window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * La source n'est attachée qu'aux utilisateurs qui n'ont pas demandé
 * une réduction des animations : en `prefers-reduced-motion: reduce`,
 * aucun octet vidéo n'est téléchargé, seul le poster est affiché.
 */
export default function HeroVideo({ src, poster }: HeroVideoProps) {
  const allowSrc = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return (
    <div className="adc-hero-media">
      <video
        className="adc-hero-video"
        src={allowSrc ? src : undefined}
        poster={poster}
        muted
        playsInline
        preload={allowSrc ? "auto" : "none"}
        disablePictureInPicture
        controls={false}
      />
    </div>
  );
}
