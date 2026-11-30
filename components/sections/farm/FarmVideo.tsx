"use client";

import { useRef } from "react";
import { tr, type Locale } from "@/lib/i18n";
import { useDeferredPoster } from "@/hooks/useDeferredPoster";
interface FarmVideoProps {
  locale: Locale;
  src?: string;
  poster?: string;
}

export default function FarmVideo({
  locale,
  src,
  poster,
}: FarmVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useDeferredPoster(videoRef);

  return (
    <div className="adc-farm-visual" aria-hidden="true">
      {src ? (
        <video
          ref={videoRef}
          className="adc-farm-video"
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
          className="adc-farm-placeholder"
          style={
            poster
              ? {
                  backgroundImage: `url("${poster}")`,
                }
              : undefined
          }
        >
          {!poster && (
            <span>{tr(locale, "Cinematic Farm Experience")}</span>
          )}
        </div>
      )}

      <div className="adc-farm-video-overlay" />

      <div className="adc-farm-video-caption">
        <span>{tr(locale, "01 — From the land")}</span>

        <span>{tr(locale, "ADC / Field Operations")}</span>
      </div>
    </div>
  );
}
