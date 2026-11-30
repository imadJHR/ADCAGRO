
"use client";

import {
  useRef,
  useSyncExternalStore,
} from "react";

import { useAgritechScrub } from "@/hooks/useAgritechScrub";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(QUERY);

  media.addEventListener("change", callback);

  return () => {
    media.removeEventListener("change", callback);
  };
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  return true;
}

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

  const reducedMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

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
            src={reducedMotion ? undefined : src}
            poster={poster}
            muted
            playsInline
            preload={
              reducedMotion ? "none" : "auto"
            }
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
