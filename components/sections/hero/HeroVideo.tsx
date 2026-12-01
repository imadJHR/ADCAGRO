"use client";

import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useVideoPoster } from "@/hooks/useVideoPoster";
import ResponsiveVideoPoster from "@/components/media/ResponsiveVideoPoster";

interface HeroVideoProps {
  src: string;
}

export default function HeroVideo({ src }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const allowSrc = !reducedMotion;
  const posterVisible = useVideoPoster(videoRef, reducedMotion);

  return (
    <div className="adc-hero-media">
      <video
        ref={videoRef}
        className="adc-hero-video"
        data-src={allowSrc ? src : undefined}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        controls={false}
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
