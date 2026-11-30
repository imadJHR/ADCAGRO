import { ArrowRight, Play } from "lucide-react";

export default function HeroContent() {
  return (
    <div className="adc-hero-intro relative z-20 flex flex-col items-start">
      
      {/* Eyebrow */}
      <div className="adc-hero-eyebrow flex flex-wrap items-center font-semibold uppercase">
        <span>Agriculture</span>

        <span className="size-1 rounded-full bg-adc-olive" />

        <span>Technology</span>

        <span className="size-1 rounded-full bg-adc-olive" />

        <span>Global Markets</span>
      </div>

      {/* Main heading */}
      <h1 className="adc-hero-title">
        <span className="block">From</span>

        <span className="block whitespace-nowrap">
          <span className="text-adc-olive">Seed</span> to
        </span>

        <span className="block">World.</span>
      </h1>

      {/* Description */}
      <p className="adc-hero-description font-medium tracking-tight">
        We develop integrated agricultural solutions that grow
        value from the land to global markets.
      </p>

      {/* Actions */}
      <div className="adc-hero-actions flex flex-wrap items-center">

        <button
          type="button"
          disabled
          className="adc-story-button group flex items-center gap-4"
        >
          <span className="adc-play-icon flex shrink-0 items-center justify-center rounded-full border border-adc-dark">
            <Play size={18} fill="currentColor" />
          </span>

          <span className="text-left text-sm font-semibold">
            Watch Our Story
          </span>
        </button>

        <span className="adc-hero-action-divider h-10 w-px bg-adc-dark/20" />

        <a
          href="#about"
          className="adc-discover-link group flex items-center gap-3 text-sm font-semibold"
        >
          Discover ADC

          <ArrowRight
            size={19}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </a>

      </div>
    </div>
  );
}