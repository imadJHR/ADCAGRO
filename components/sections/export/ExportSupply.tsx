import { editorialLabel } from "@/lib/content/editorial-label";
import { tr, type Locale } from "@/lib/i18n";


import Image from "next/image";
import "./export.css";

const exportImage = { src: "/images/export/packing.jpg", alt: "Illustrative agricultural produce packing facility" };

const stages = [
  { title: "Harvest & sourcing", description: "Connecting agricultural production with market requirements." },
  { title: "Quality & preparation", description: "Preparing products with attention to consistency and quality." },
  { title: "Packaging & handling", description: "Organizing products for the next stage of distribution." },
  { title: "Logistics & markets", description: "Coordinating the journey from production to market." },
];

function RouteArtwork() {
  return (
    <svg viewBox="0 0 760 110" className="adc-export-route" aria-hidden="true" focusable="false">
      <path d="M0 80 H155 Q180 80 180 55 V35 Q180 20 200 20 H380 Q405 20 405 45 V68 Q405 88 430 88 H590 Q620 88 620 60 V42 Q620 20 645 20 H760" fill="none" stroke="currentColor" strokeWidth="1" opacity=".25" vectorEffect="non-scaling-stroke" />
      <path className="adc-export-route-draw" d="M0 80 H155 Q180 80 180 55 V35 Q180 20 200 20 H380 Q405 20 405 45 V68 Q405 88 430 88 H590 Q620 88 620 60 V42 Q620 20 645 20 H760" pathLength="1" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {[[72,80],[270,20],[500,88],[700,20]].map(([x,y],i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="10" fill="var(--adc-dark)" stroke="currentColor" strokeWidth="1" />
          <circle r="3" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

export default function ExportSupply({ locale }: { locale: Locale }) {
  return (
    <section id="export" className="adc-export" aria-labelledby="adc-export-title">
      <div className="adc-container adc-export-inner">
        <div className="adc-export-meta">
          <span>{editorialLabel(tr(locale, "07 — Export & Supply Chain"))}</span>

        </div>
        <div className="adc-export-heading">
          <h2 id="adc-export-title">{tr(locale, "From harvest to")}{" "}<span>{tr(locale, "global markets.")}</span></h2>
          <p>{tr(locale, "Connecting agriculture with distribution through a coordinated supply chain, from the field to the market.")}</p>
        </div>

        <div className="adc-export-diagram" aria-hidden="true">
          <RouteArtwork />
        </div>

        <div className="adc-export-grid">
          <figure className="adc-export-figure">
            <div className="adc-export-photo">
              <Image src={exportImage.src} alt={tr(locale, exportImage.alt)} fill loading="lazy" sizes="(max-width: 900px) 90vw, (max-width: 1920px) 48vw, 950px" />
            </div>
            <figcaption>{tr(locale, "From harvest to preparation.")}</figcaption>
          </figure>

          <ol className="adc-export-steps">
            {stages.map(({ title, description }, index) => (
              <li key={title} className="adc-export-step">
                <span className="adc-export-step-number">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{tr(locale, title)}</h3>
                  <p>{tr(locale, description)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
