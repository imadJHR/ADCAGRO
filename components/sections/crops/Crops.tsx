import Image from "next/image";

// Enable only once all five commissioned photographs exist in public/images/crops.
const photographsReady = false;

const crops = [
  { name: "Dates", detail: "Date palms", image: "dates.webp", alt: "Ripe dates on a date palm", motif: "01", color: "dates" },
  { name: "Olives", detail: "Olive groves", image: "olives.webp", alt: "Fresh olives on a silvery olive branch", motif: "02", color: "olives" },
  { name: "Citrus", detail: "Citrus orchards", image: "citrus.webp", alt: "Ripe citrus fruit among green leaves", motif: "03", color: "citrus" },
  { name: "Wheat", detail: "Cereal crops", image: "wheat.webp", alt: "Golden wheat heads in a cultivated field", motif: "04", color: "wheat" },
  { name: "Alfalfa", detail: "Forage crops", image: "alfalfa.webp", alt: "Healthy green alfalfa leaves in a field", motif: "05", color: "alfalfa" },
] as const;

function FieldLines({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 640 440" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {Array.from({ length: 15 }, (_, index) => (
        <path key={index} d={`M ${-240 + index * 45} 480 C ${70 + index * 25} 340, ${-30 + index * 36} 180, ${340 + index * 34} -60`} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

export default function Crops() {
  return (
    <section id="products" className="adc-crops" aria-labelledby="adc-crops-title">
      <div className="adc-container adc-crops-inner">
        <div className="adc-crops-top">
          <span className="adc-crops-eyebrow">06 — Our Crops</span>
          <div className="adc-crops-chapter" aria-hidden="true"><span>06</span><i /><span>09</span></div>
        </div>

        <div className="adc-crops-heading">
          <div>
            <span className="adc-crops-kicker">The diversity of agriculture</span>
            <h2 id="adc-crops-title">A land of <span>possibilities.</span></h2>
          </div>
          <p>From orchards to open fields, five crop families reflect the diversity of agricultural production.</p>
        </div>

        <div className="adc-crops-grid">
          {crops.map((crop, index) => (
            <article key={crop.name} className={`adc-crop adc-crop--${crop.color}`}>
              <div className="adc-crop-media">
                {photographsReady ? (
                  <Image src={`/images/crops/${crop.image}`} alt={crop.alt} fill sizes={index < 2 ? "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 55vw" : "(max-width: 767px) 100vw, 33vw"} />
                ) : (
                  <div className="adc-crop-placeholder" aria-hidden="true">
                    <FieldLines className="adc-crop-field-lines" />
                    <span className="adc-crop-placeholder-index">{crop.motif}</span>
                  </div>
                )}
                <span className="adc-crop-index" aria-hidden="true">{crop.motif} / 05</span>
              </div>
              <div className="adc-crop-caption">
                <h3>{crop.name}</h3>
                <span>{crop.detail}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="adc-crops-footer">
          <span>Rooted in diversity.</span>
          <span>ADC / Crop Portfolio</span>
        </div>
      </div>
    </section>
  );
}
