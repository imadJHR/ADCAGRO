
"use client";

import { useRef, useSyncExternalStore } from "react";

import { useDroneScrub } from "@/hooks/useDroneScrub";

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

  const reducedMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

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
          src={reducedMotion ? undefined : src}
          poster={poster}
          muted
          playsInline
          preload={reducedMotion ? "none" : "auto"}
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
