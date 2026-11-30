import { tr, type Locale } from "@/lib/i18n";
import Image from "next/image";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import "./footer.css";

const groups = [
  { title: "Company", links: [{ label: "About ADC", href: "#about" }, { label: "Our vision", href: "#vision" }, { label: "Contact", href: "#contact" }] },
  { title: "Expertise", links: [{ label: "Farm management", href: "#farm-management" }, { label: "Agricultural drones", href: "#agricultural-drones" }, { label: "Agritech & Filahi", href: "#agritech" }] },
  { title: "Production", links: [{ label: "Our crops", href: "#products" }, { label: "Export & supply chain", href: "#export" }] },
];

export default function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="adc-footer">
      <div className="adc-container adc-footer-inner">
        <div className="adc-footer-top">
          <div className="adc-footer-brand-block">
            <a href="#home" className="adc-footer-brand" aria-label={tr(locale, "ADC — Home")}>
              <Image src="/brand/logo-footer.png" alt={tr(locale, "Agricultural Development Company")} width={640} height={468} sizes="(max-width: 1111px) 100px, (min-width: 1600px) 144px, 9vw" loading="lazy" />
            </a>
            <p>{tr(locale, "Rooted in nature.")}<br />{tr(locale, "Driven by expertise.")}</p>
          </div>
          <nav aria-label={tr(locale, "Footer navigation")} className="adc-footer-nav">
            {groups.map(group => (
              <div key={group.title} className="adc-footer-group">
                <h2>{tr(locale, group.title)}</h2>
                {group.links.map(link => (
                  <a key={link.href} href={link.href}>{tr(locale, link.label)}<ArrowUpRight size={14} aria-hidden="true" /></a>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <div className="adc-footer-signature">
          <div>
            <span className="adc-footer-label">{tr(locale, "AGRICULTURAL DEVELOPMENT COMPANY")}</span>
            <p>{tr(locale, "From seed")}{" "}<span>{tr(locale, "to world.")}</span></p>
          </div>
          <a href="#home" className="adc-footer-back" aria-label={tr(locale, "Back to top")}><ArrowUp size={27} strokeWidth={1.5} aria-hidden="true" /><span>{tr(locale, "Back to top")}</span></a>
        </div>
        <div className="adc-footer-bottom"><span>{tr(locale, "© ADC — Agricultural Development Company")}</span><span>adcagro.com</span></div>
      </div>
    </footer>
  );
}
