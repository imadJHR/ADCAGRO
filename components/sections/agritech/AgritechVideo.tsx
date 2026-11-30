"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useRef } from "react";
import { useAgritechScrub } from "@/hooks/useAgritechScrub";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDeferredPoster } from "@/hooks/useDeferredPoster";

interface AgritechVideoProps {
  locale: Locale;
  src?: string;
  poster?: string;
}

export default function AgritechVideo({
  locale,
  src,
  poster,
}: AgritechVideoProps) {
  const visualRef = useRef<HTMLDivElement>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  const reducedMotion = useReducedMotion();

  useAgritechScrub(
    visualRef,
    videoRef,
    Boolean(src) && !reducedMotion
  );
  useDeferredPoster(videoRef);

  return (
    <div className="adc-agritech-media">
      <div
        ref={visualRef}
        className="adc-agritech-visual"
        aria-hidden="true"
      >
        {src ? (
          <video
            ref={videoRef}
            className="adc-agritech-video"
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
            className="adc-agritech-placeholder"
            style={
              poster
                ? {
                    backgroundImage: `url("${poster}")`,
                  }
                : undefined
            }
          >
            {!poster && (
              <span>{tr(locale, "Connected Agriculture")}</span>
            )}
          </div>
        )}

        <div className="adc-agritech-overlay" />

        <div className="adc-agritech-visual-label">
          <span className="adc-agritech-status" />{tr(locale, "Agriculture meets intelligence.")}</div>
      </div>

      <div className="adc-agritech-media-caption">
        <span>{tr(locale, "ADC / FILAHI")}</span>

        <span>{tr(locale, "05.01 — Digital Agriculture")}</span>
      </div>
    </div>
  );
}
