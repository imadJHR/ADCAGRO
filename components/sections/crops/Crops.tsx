"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const crops = [
  { name: "Dates", detail: "Date palms", image: "dates.webp", alt: "Date palms in a cultivated plantation", motif: "01", color: "dates" },
  { name: "Olives", detail: "Olive groves", image: "olives.webp", alt: "Olive trees in an orchard", motif: "02", color: "olives" },
  { name: "Citrus", detail: "Citrus orchards", image: "citrus.jpg", alt: "Rows of orange trees bearing ripe fruit", motif: "03", color: "citrus" },
  { name: "Wheat", detail: "Cereal crops", image: "wheat.jpg", alt: "Golden wheat heads and curved rows of a wheat field", motif: "04", color: "wheat" },
  { name: "Alfalfa", detail: "Forage crops", image: "alfalfa.webp", alt: "Cultivated alfalfa vegetation", motif: "05", color: "alfalfa" },
] as const;

function FieldLines() {
  return (
    <svg className="adc-crops-field-art" viewBox="0 0 640 240" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {Array.from({ length: 19 }, (_, index) => (
        <path key={index} d={`M ${-180 + index * 40} 260 C ${100 + index * 18} 180, ${-40 + index * 36} 45, ${270 + index * 34} -40`} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

export default function Crops({ locale }: { locale: Locale }) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section) return;

    const media = gsap.matchMedia();
    media.add({
      all: "all",
      desktop: "(min-width: 1024px) and (min-height: 650px)",
      reducedMotion: "(prefers-reduced-motion: reduce)",
    }, (context) => {
      if (context.conditions?.reducedMotion) return;

      const desktop = Boolean(context.conditions?.desktop);
      const heading = section.querySelector<HTMLElement>(".adc-crops-heading");
      if (heading) {
        gsap.fromTo(heading, { y: desktop ? 28 : 12 }, {
          y: 0, ease: "none",
          scrollTrigger: { trigger: heading, start: "top 95%", end: "top 55%", scrub: true, invalidateOnRefresh: true },
        });
      }

      section.querySelectorAll<HTMLElement>(".adc-crop").forEach((card) => {
        const frame = card.querySelector<HTMLElement>(".adc-crop-media");
        const photograph = card.querySelector<HTMLElement>(".adc-crop-photograph");
        const caption = card.querySelector<HTMLElement>(".adc-crop-caption");
        if (frame && photograph && desktop) {
          gsap.fromTo(photograph, { yPercent: -3, scale: 1.08 }, {
            yPercent: 3, scale: 1.08, ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          });
        }
        if (caption) {
          gsap.fromTo(caption, { y: desktop ? 16 : 8 }, {
            y: 0, ease: "none",
            scrollTrigger: { trigger: card, start: "top 95%", end: "top 50%", scrub: true, invalidateOnRefresh: true },
          });
        }
      });

      // Crops adds no pin or spacer. Upstream cinematic stages retain their own geometry.
      ScrollTrigger.sort();
    });

    return () => media.revert();
  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} id="products" className="adc-crops" aria-labelledby="adc-crops-title">
      <div className="adc-container adc-crops-inner">
        <div className="adc-crops-top">
          <span className="adc-crops-eyebrow">{tr(locale, "06 — Our Crops")}</span>
          <div className="adc-crops-chapter" aria-hidden="true"><span>06</span><i /><span>09</span></div>
        </div>

        <div className="adc-crops-heading">
          <div>
            <span className="adc-crops-kicker">{tr(locale, "The diversity of agriculture")}</span>
            <h2 id="adc-crops-title">{tr(locale, "A land of")}{" "}<span>{tr(locale, "possibilities.")}</span></h2>
          </div>
          <p>{tr(locale, "From orchards to open fields, five crop families reflect the diversity of agricultural production.")}</p>
        </div>

        <div className="adc-crops-atlas-strip" aria-hidden="true">
          <FieldLines />
          <div className="adc-crops-atlas-label">
            <span>{tr(locale, "ADC / FIELD ATLAS")}</span>
            <span>{tr(locale, "05 CROP FAMILIES")}</span>
          </div>
        </div>

        <div className="adc-crops-grid">
          {crops.map((crop, index) => (
            <article key={crop.name} className={`adc-crop adc-crop--${crop.color}`}>
              <div className="adc-crop-media">
                <div className="adc-crop-photograph">
                  <Image
                    src={`/images/crops/${crop.image}`}
                    alt={tr(locale, crop.alt)}
                    fill
                    loading="lazy"
                    sizes={index === 0
                      ? "(max-width: 767px) 90vw, (max-width: 1023px) 90vw, (max-width: 1920px) 52vw, 1000px"
                      : index === 1
                        ? "(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 37vw"
                        : "(max-width: 767px) 90vw, (max-width: 1023px) 45vw, 29vw"}
                  />
                </div>
                <span className="adc-crop-index" aria-hidden="true">{crop.motif} / 05</span>
              </div>
              <div className="adc-crop-caption">
                <h3>{tr(locale, crop.name)}</h3>
                <span>{tr(locale, crop.detail)}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="adc-crops-footer">
          <span>{tr(locale, "Rooted in diversity.")}</span>
          <span>{tr(locale, "ADC / Crop Portfolio")}</span>
        </div>
      </div>
    </section>
  );
}
