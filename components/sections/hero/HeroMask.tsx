
import type { ReactNode } from "react";

interface HeroMaskProps {
  children: ReactNode;
}

export default function HeroMask({
  children,
}: HeroMaskProps) {
  return (
    <div
      className="adc-hero-visual"
      aria-hidden="true"
    >
      <svg
        className="pointer-events-none absolute h-0 w-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath
            id="adc-hero-mask"
            clipPathUnits="objectBoundingBox"
          >
            <path
              id="adc-hero-mask-path"
              d="M 0,1
                 C 0.20,0.88 0.27,0.52 0.46,0.34
                 C 0.65,0.16 0.83,0.09 1,0.06
                 L 1,0.78
                 C 0.91,0.84 0.85,0.93 0.80,1
                 Z"
            />
          </clipPath>
        </defs>
      </svg>

      <div className="adc-hero-mask">
        {children}
      </div>
    </div>
  );
}
