import { tr, type Locale } from "@/lib/i18n";
import type { CSSProperties } from "react";
import { ArrowDown } from "lucide-react";

interface HeroProgressProps {
  locale: Locale;
  progress?: number;
  chapter?: number;
  totalChapters?: number;
}

export default function HeroProgress({
  locale,
  progress = 0,
  chapter = 1,
  totalChapters = 9,
}: HeroProgressProps) {
  const value = Math.min(1, Math.max(0, progress));

  return (
    <div className="adc-hero-progress" aria-hidden="true">
      <span className="adc-progress-current">
        {String(chapter).padStart(2, "0")}
      </span>

      <div className="adc-progress-track">
        <div
          className="adc-progress-fill"
          style={
            {
              "--progress": value,
            } as CSSProperties
          }
        />
      </div>

      <span className="adc-progress-total">
        {String(totalChapters).padStart(2, "0")}
      </span>

      <div className="adc-progress-scroll">
        <span>{tr(locale, "Scroll to explore")}</span>
        <ArrowDown size={16} strokeWidth={1.5} />
      </div>
    </div>
  );
}