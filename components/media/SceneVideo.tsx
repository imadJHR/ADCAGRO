"use client";

import Image from "next/image";
import { useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useNearViewport } from "@/hooks/useNearViewport";
import { useSceneScrub } from "@/hooks/useVideoScrub";
import { useVideoPoster } from "@/hooks/useVideoPoster";

interface SceneVideoProps {
  scene: "farm" | "drones" | "agritech";
  src: string;
  poster: string;
}

export default function SceneVideo({ scene, src, poster }: SceneVideoProps) {
  const visualRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const posterVisible = useVideoPoster(videoRef, reducedMotion);
  const near = useNearViewport(visualRef);

  useSceneScrub(visualRef, videoRef, scene !== "farm" && !reducedMotion);

  const frame = (
    <Image
      className="adc-video-poster"
      data-hidden={!posterVisible}
      src={poster}
      alt=""
      fill
      sizes={scene === "agritech" ? "(max-width: 1023px) 90vw, 44vw" : "90vw"}
      loading="eager"
    />
  );

  return (
    <div ref={visualRef} className={`adc-${scene}-visual adc-scroll-media`} aria-hidden="true">
      <video
        ref={videoRef}
        className={`adc-${scene}-video`}
        data-src={src}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
      />
      {near && frame}
      <noscript>{frame}</noscript>
    </div>
  );
}
