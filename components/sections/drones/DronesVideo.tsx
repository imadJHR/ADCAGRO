"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useRef } from "react";
import { useDroneScrub } from "@/hooks/useDroneScrub";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDeferredPoster } from "@/hooks/useDeferredPoster";

interface DronesVideoProps {
  locale: Locale;
  src?: string;
  poster?: string;
}

export default function DronesVideo({
  locale,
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
  useDeferredPoster(videoRef);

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
          data-poster={poster}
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
            <span>{tr(locale, "Aerial Technology Experience")}</span>
          )}
        </div>
      )}

      <div className="adc-drones-overlay" />

      <div className="adc-drones-video-meta">
        <span>
          <i />{tr(locale, "Aerial Operations")}</span>

        <span>{tr(locale, "ADC — Precision Agriculture")}</span>
      </div>

      <div className="adc-drones-crosshair">
        <span />
        <span />
      </div>
    </div>
  );
}
