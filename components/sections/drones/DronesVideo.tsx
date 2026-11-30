
"use client";

import { useRef } from "react";
import { useDroneScrub } from "@/hooks/useDroneScrub";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface DronesVideoProps {
  src?: string;
  poster?: string;
}

export default function DronesVideo({
  src,
  poster,
}: DronesVideoProps) {
  const visualRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const reducedMotion = useReducedMotion();

  useDroneScrub(
    visualRef,
    videoRef,
    Boolean(src) && !reducedMotion
  );

  return (
    <div
      ref={visualRef}
      className="adc-drones-visual"
      aria-hidden="true"
    >
      {src ? (
        <video
          ref={videoRef}
          className="adc-drones-video"
          data-src={src}
          poster={poster}
          muted
          playsInline
          preload="none"
          autoPlay={false}
          controls={false}
          disablePictureInPicture
        />
      ) : (
        <div
          className="adc-drones-placeholder"
          style={
            poster
              ? {
                  backgroundImage: `url("${poster}")`,
                }
              : undefined
          }
        >
          {!poster && (
            <span>Aerial Technology Experience</span>
          )}
        </div>
      )}

      <div className="adc-drones-overlay" />

      <div className="adc-drones-video-meta">
        <span>
          <i />
          Aerial Operations
        </span>

        <span>ADC — Precision Agriculture</span>
      </div>

      <div className="adc-drones-crosshair">
        <span />
        <span />
      </div>
    </div>
  );
}
