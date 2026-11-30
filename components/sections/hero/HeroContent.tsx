import { ArrowRight, Play } from "lucide-react";

export default function HeroContent() {
  return (
    <div className="relative z-20 flex w-full flex-col items-start lg:w-[48%]">
      
      {/* Eyebrow */}
      <div className="mb-7 flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-xs">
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
      <p className="mt-7 max-w-[460px] text-base font-medium leading-relaxed tracking-tight lg:text-xl">
        We develop integrated agricultural solutions that grow
        value from the land to global markets.
      </p>

      {/* Actions */}
      <div className="mt-9 flex flex-wrap items-center gap-7">

        <button
          type="button"
          disabled
          className="adc-story-button group flex items-center gap-4"
        >
          <span className="adc-play-icon flex size-14 items-center justify-center rounded-full border border-adc-dark">
            <Play size={18} fill="currentColor" />
          </span>

          <span className="text-left text-sm font-semibold">
            Watch Our Story
          </span>
        </button>

        <span className="hidden h-10 w-px bg-adc-dark/20 sm:block" />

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