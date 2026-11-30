"use client";

import { useRef } from "react";
import { useDeferredPoster } from "@/hooks/useDeferredPoster";

interface AboutVideoProps {
  src: string;
  poster: string;
}

export default function AboutVideo({ src, poster }: AboutVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useDeferredPoster(videoRef);

  return (
    <div className="adc-about-visual" aria-hidden="true">
      <video
        ref={videoRef}
        className="adc-about-video"
        data-src={src}
        data-poster={poster}
        muted
        playsInline
        preload="none"
        autoPlay={false}
        controls={false}
        disablePictureInPicture
      />
      <div className="adc-about-overlay" />
    </div>
  );
}
