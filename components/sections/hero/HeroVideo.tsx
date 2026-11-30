"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";

interface HeroVideoProps {
  src: string;
  poster: string;
}

export default function HeroVideo({ src, poster }: HeroVideoProps) {
  const allowSrc = !useReducedMotion();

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
