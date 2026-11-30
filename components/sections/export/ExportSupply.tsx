"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { Boxes, ClipboardCheck, Sprout, Truck } from "lucide-react";
import "./export.css";

const exportImage = { src: "/images/export/packing.jpg", alt: "Illustrative agricultural produce packing facility" };

const stages = [
  { title: "Harvest & sourcing", description: "Connecting agricultural production with market requirements.", Icon: Sprout },
  { title: "Quality & preparation", description: "Preparing products with attention to consistency and quality.", Icon: ClipboardCheck },
  { title: "Packaging & handling", description: "Organizing products for the next stage of distribution.", Icon: Boxes },
  { title: "Logistics & markets", description: "Coordinating the journey from production to market.", Icon: Truck },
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
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const section = ref.current;
    if (!section) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const route = section.querySelector(".adc-export-route-draw");
      const diagram = section.querySelector(".adc-export-diagram");
      if (route && diagram) {
        gsap.fromTo(route, { strokeDasharray: "1 1", strokeDashoffset: 1 }, {
          strokeDashoffset: 0, ease: "none",
          scrollTrigger: { trigger: diagram, start: "top 95%", end: "bottom 55%", scrub: true },
        });
      }
      section.querySelectorAll<HTMLElement>(".adc-export-step").forEach((step) => {
        gsap.fromTo(step, { y: 12 }, {
          y: 0, duration: .65, ease: "power2.out",
          scrollTrigger: { trigger: step, start: "top 92%", once: true },
        });
      });
    });
    return () => mm.revert();
  }, { scope: ref });

  return (
    <section id="export" ref={ref} className="adc-export" aria-labelledby="adc-export-title">
      <div className="adc-container adc-export-inner">
        <div className="adc-export-meta">
          <span>{tr(locale, "07 — Export & Supply Chain")}</span>
          <span className="adc-export-chapter">07 <i /> 09</span>
        </div>
        <div className="adc-export-heading">
          <h2 id="adc-export-title">{tr(locale, "From harvest to")}{" "}<span>{tr(locale, "global markets.")}</span></h2>
          <p>{tr(locale, "Connecting agriculture with distribution through a coordinated supply chain, from the field to the market.")}</p>
        </div>

        <div className="adc-export-diagram" aria-hidden="true">
          <div className="adc-export-diagram-label"><span>{tr(locale, "THE JOURNEY")}</span><span>{tr(locale, "FIELD → MARKET")}</span></div>
          <RouteArtwork />
        </div>

        <div className="adc-export-grid">
          <figure className="adc-export-figure">
            <div className="adc-export-photo">
              <Image src={exportImage.src} alt={tr(locale, exportImage.alt)} fill loading="lazy" sizes="(max-width: 900px) 90vw, (max-width: 1920px) 48vw, 950px" />
              <div className="adc-export-photo-label"><span>{tr(locale, "ADC / SUPPLY CHAIN")}</span><span>{tr(locale, "FIELD TO MARKET")}</span></div>
            </div>
            <figcaption>{tr(locale, "From harvest to preparation.")}</figcaption>
          </figure>

          <ol className="adc-export-steps">
            {stages.map(({ title, description, Icon }, index) => (
              <li key={title} className="adc-export-step">
                <span className="adc-export-step-number">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{tr(locale, title)}</h3>
                  <p>{tr(locale, description)}</p>
                </div>
                <Icon size={27} strokeWidth={1.35} aria-hidden="true" />
              </li>
            ))}
          </ol>
        </div>
        <div className="adc-export-meta adc-export-footer"><span>{tr(locale, "Rooted in production.")}</span><span>{tr(locale, "Connected to markets.")}</span></div>
      </div>
    </section>
  );
}
