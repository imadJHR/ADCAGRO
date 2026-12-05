import { editorialLabel } from "@/lib/content/editorial-label";
import { tr, type Locale } from "@/lib/i18n";


import Image from "next/image";

const crops = [
  { name: "Dates", detail: "Date palms", image: "dates.webp", alt: "Date palms in a cultivated plantation", color: "dates" },
  { name: "Olives", detail: "Olive groves", image: "olives.webp", alt: "Olive trees in an orchard", color: "olives" },
  { name: "Citrus", detail: "Citrus orchards", image: "citrus.jpg", alt: "Rows of orange trees bearing ripe fruit", color: "citrus" },
  { name: "Wheat", detail: "Cereal crops", image: "wheat.jpg", alt: "Golden wheat heads and curved rows of a wheat field", color: "wheat" },
  { name: "Alfalfa", detail: "Forage crops", image: "alfalfa.webp", alt: "Cultivated alfalfa vegetation", color: "alfalfa" },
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
  return (
    <section id="products" className="adc-crops" aria-labelledby="adc-crops-title">
      <div className="adc-container adc-crops-inner">
        <div className="adc-crops-top">
          <span className="adc-crops-eyebrow">{editorialLabel(tr(locale, "06 — Our Crops"))}</span>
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
              </div>
              <div className="adc-crop-caption">
                <h3>{tr(locale, crop.name)}</h3>
                <span>{tr(locale, crop.detail)}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
