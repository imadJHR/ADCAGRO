"use client";

import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useVideoPoster } from "@/hooks/useVideoPoster";
import ResponsiveVideoPoster from "@/components/media/ResponsiveVideoPoster";

interface AboutVideoProps {
  src: string;
}

export default function AboutVideo({ src }: AboutVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const posterVisible = useVideoPoster(videoRef, reducedMotion);

  return (
    <div className="adc-about-visual" aria-hidden="true">
      <video
        ref={videoRef}
        className="adc-about-video"
        data-src={src}
        muted
        playsInline
        preload="none"
        autoPlay={false}
        controls={false}
        disablePictureInPicture
      />
      <ResponsiveVideoPoster
        scene="about"
        className="adc-video-poster adc-about-poster"
        sizes="100vw"
        hidden={!posterVisible}
      />
      <div className="adc-about-overlay" />
    </div>
  );
}
