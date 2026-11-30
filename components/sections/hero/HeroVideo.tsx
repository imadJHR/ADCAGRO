"use client";

import { useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import ResponsiveVideoPoster from "@/components/media/ResponsiveVideoPoster";

interface HeroVideoProps {
  src: string;
}

export default function HeroVideo({ src }: HeroVideoProps) {
  const allowSrc = !useReducedMotion();
  const [posterVisible, setPosterVisible] = useState(true);

  return (
    <div className="adc-hero-media">
      <video
        className="adc-hero-video"
        data-src={allowSrc ? src : undefined}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        controls={false}
        onSeeked={(event) => {
          if (!posterVisible || event.currentTarget.readyState < 2) return;
          requestAnimationFrame(() => setPosterVisible(false));
        }}
      />
      <ResponsiveVideoPoster
        scene="hero"
        className="adc-video-poster adc-hero-poster"
        sizes="(min-width: 1024px) 72vw, 100vw"
        priority
        hidden={!posterVisible}
      />
    </div>
  );
}
