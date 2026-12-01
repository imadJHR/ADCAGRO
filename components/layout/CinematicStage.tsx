"use client";

import { useRef, type ReactNode } from "react";
import { useVideoScrub } from "@/hooks/useVideoScrub";

export default function CinematicStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useVideoScrub(stageRef);

  return (
    <div ref={stageRef} className="adc-story-stage">
      {children}
    </div>
  );
}
