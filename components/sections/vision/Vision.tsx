"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import "./vision.css";

const principles = [
  { title: "Respect for the land", description: "Approaching agricultural development with attention to soil, water and natural resources." },
  { title: "Progress through innovation", description: "Bringing agricultural knowledge and technology together to support better decisions." },
  { title: "Long-term value", description: "Connecting production, people and markets with a perspective that looks beyond the next harvest." },
];

function GrowthArtwork() {
  return (
    <svg className="adc-vision-art" viewBox="0 0 240 240" aria-hidden="true" focusable="false" fill="none">
      <circle cx="120" cy="120" r="103" stroke="currentColor" strokeWidth=".6" opacity=".35" />
      <circle cx="120" cy="120" r="82" stroke="currentColor" strokeWidth=".6" opacity=".25" />
      <path d="M120 17V223M17 120H223" stroke="currentColor" strokeWidth=".6" opacity=".25" />
      {Array.from({length: 9}, (_, i) => (
        <g key={i} transform={`rotate(${i*40} 120 120)`}>
          <path className="adc-vision-leaf" d="M120 120 Q76 75 120 32 Q164 75 120 120Z" pathLength="1" stroke="currentColor" strokeWidth="1.2" />
          <path d="M120 120V32" stroke="currentColor" strokeWidth=".6" opacity=".55" />
        </g>
      ))}
      <circle cx="120" cy="120" r="5" fill="currentColor" />
    </svg>
  );
}

export default function Vision({ locale }: { locale: Locale }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const section = ref.current;
    if (!section) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const artwork = section.querySelector(".adc-vision-art");
      const leaves = section.querySelectorAll(".adc-vision-leaf");
      if (artwork && leaves.length) {
        gsap.fromTo(leaves, { strokeDasharray: "1 1", strokeDashoffset: 1 }, {
          strokeDashoffset: 0, stagger: .055, ease: "none",
          scrollTrigger: { trigger: artwork, start: "top 95%", end: "bottom 45%", scrub: true },
        });
      }
      section.querySelectorAll<HTMLElement>(".adc-vision-principle").forEach((row) => {
        gsap.fromTo(row, { y: 12 }, { y: 0, duration: .6, ease: "power2.out",
          scrollTrigger: { trigger: row, start: "top 92%", once: true },
        });
      });
    });
    return () => media.revert();
  }, { scope: ref });

  return (
    <section ref={ref} id="vision" className="adc-vision" aria-labelledby="adc-vision-title">
      <div className="adc-container adc-vision-inner">
        <div className="adc-vision-meta">
          <span>{tr(locale, "08 — Our Vision")}</span>
          <span className="adc-vision-chapter">08 <i /> 09</span>
        </div>
        <div className="adc-vision-heading">
          <div>
            <span className="adc-vision-kicker">{tr(locale, "A perspective beyond today")}</span>
            <h2 id="adc-vision-title">{tr(locale, "Cultivating")}{" "}<span>{tr(locale, "tomorrow.")}</span></h2>
          </div>
          <div className="adc-vision-emblem">
            <GrowthArtwork />
            <span>{tr(locale, "ADC / GROWTH IN BALANCE")}</span>
          </div>
        </div>
        <figure className="adc-vision-figure">
          <div className="adc-vision-photo">
            <Image src="/images/vision/land.jpg" alt={tr(locale, "Illustrative cultivated agricultural landscape")} fill loading="lazy" sizes="(max-width: 767px) 90vw, 90vw" />
            <div className="adc-vision-photo-caption"><span>{tr(locale, "THE LAND")}</span><span>{tr(locale, "THE NEXT GENERATION")}</span></div>
          </div>
          <figcaption>{tr(locale, "Looking ahead, grounded in agriculture.")}</figcaption>
        </figure>
        <div className="adc-vision-bottom">
          <div className="adc-vision-statement">
            <p>{tr(locale, "Our vision is to connect agricultural expertise, innovation and responsible resource management to create lasting value.")}</p>
            <a className="adc-vision-link" href="#export">{tr(locale, "Explore our approach")}<ArrowUpRight size={18} aria-hidden="true" /></a>
          </div>
          <ol className="adc-vision-principles">
            {principles.map((item, i) => (
              <li key={item.title} className="adc-vision-principle">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{tr(locale, item.title)}</h3><p>{tr(locale, item.description)}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="adc-vision-meta adc-vision-footer"><span>{tr(locale, "Rooted in nature.")}</span><span>{tr(locale, "Focused on tomorrow.")}</span></div>
      </div>
    </section>
  );
}
