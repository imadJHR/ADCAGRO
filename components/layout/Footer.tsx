import Image from "next/image";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import "./footer.css";

const groups = [
  { title: "Company", links: [{ label: "About ADC", href: "#about" }, { label: "Our vision", href: "#vision" }, { label: "Contact", href: "#contact" }] },
  { title: "Expertise", links: [{ label: "Farm management", href: "#farm-management" }, { label: "Agricultural drones", href: "#agricultural-drones" }, { label: "Agritech & Filahi", href: "#agritech" }] },
  { title: "Production", links: [{ label: "Our crops", href: "#products" }, { label: "Export & supply chain", href: "#export" }] },
];

export default function Footer() {
  return (
    <footer className="adc-footer">
      <div className="adc-container adc-footer-inner">
        <div className="adc-footer-top">
          <div className="adc-footer-brand-block">
            <a href="#home" className="adc-footer-brand" aria-label="ADC — Home">
              <Image src="/brand/logo-footer.svg" alt="Agricultural Development Company" width={92} height={70} loading="lazy" />
            </a>
            <p>Rooted in nature.<br />Driven by expertise.</p>
          </div>
          <nav aria-label="Footer navigation" className="adc-footer-nav">
            {groups.map(group => (
              <div key={group.title} className="adc-footer-group">
                <h2>{group.title}</h2>
                {group.links.map(link => (
                  <a key={link.href} href={link.href}>{link.label}<ArrowUpRight size={14} aria-hidden="true" /></a>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <div className="adc-footer-signature">
          <div>
            <span className="adc-footer-label">AGRICULTURAL DEVELOPMENT COMPANY</span>
            <p>From seed <span>to world.</span></p>
          </div>
          <a href="#home" className="adc-footer-back" aria-label="Back to top"><ArrowUp size={27} strokeWidth={1.5} aria-hidden="true" /><span>Back to top</span></a>
        </div>
        <div className="adc-footer-bottom"><span>© ADC — Agricultural Development Company</span><span>adcagro.com</span></div>
      </div>
    </footer>
  );
}
