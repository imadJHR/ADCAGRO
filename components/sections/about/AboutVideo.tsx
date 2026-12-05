"use client";

import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useNearViewport } from "@/hooks/useNearViewport";
import { useVideoPoster } from "@/hooks/useVideoPoster";
import ResponsiveVideoPoster from "@/components/media/ResponsiveVideoPoster";

interface AboutVideoProps {
  src: string;
}

export default function AboutVideo({ src }: AboutVideoProps) {
  const visualRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const posterVisible = useVideoPoster(videoRef, reducedMotion);
  const near = useNearViewport(visualRef);
  const frame = (
    <ResponsiveVideoPoster
      scene="about"
      className="adc-video-poster adc-about-poster"
      sizes="100vw"
      hidden={!posterVisible}
    />
  );

  return (
    <div ref={visualRef} className="adc-about-visual" aria-hidden="true">
      <div className="adc-about-frame">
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
        {near && frame}
        <noscript>{frame}</noscript>
      </div>
      <div className="adc-about-overlay" />
    </div>
  );
}
