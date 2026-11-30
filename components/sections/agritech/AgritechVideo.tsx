
"use client";

import { useRef } from "react";
import { useAgritechScrub } from "@/hooks/useAgritechScrub";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface AgritechVideoProps {
  src?: string;
  poster?: string;
}

export default function AgritechVideo({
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
              <span>Connected Agriculture</span>
            )}
          </div>
        )}

        <div className="adc-agritech-overlay" />

        <div className="adc-agritech-visual-label">
          <span className="adc-agritech-status" />

          Agriculture meets intelligence.
        </div>
      </div>

      <div className="adc-agritech-media-caption">
        <span>ADC / FILAHI</span>

        <span>05.01 — Digital Agriculture</span>
      </div>
    </div>
  );
}
