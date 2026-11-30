import Image from "next/image";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import "./footer.css";

const links = [
  { label: "Home", href: "#home" },
  { label: "About ADC", href: "#about" },
  { label: "Our activities", href: "#activities" },
  { label: "Our crops", href: "#products" },
  { label: "Export & supply chain", href: "#export" },
  { label: "Our vision", href: "#vision" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  return (
    <footer className="adc-footer">
      <div className="adc-container adc-footer-inner">
        <div className="adc-footer-top">
          <a href="#home" className="adc-footer-brand" aria-label="ADC — Home">
            <Image src="/brand/logo-header.svg" alt="ADC" width={92} height={70} loading="lazy" />
            <span>Agricultural<br />Development<br />Company</span>
          </a>
          <p>From the land<br />to global markets.</p>
          <a href="#home" className="adc-footer-back">Back to top <ArrowUp size={18} aria-hidden="true" /></a>
        </div>
        <div className="adc-footer-middle">
          <span className="adc-footer-label">Explore ADC</span>
          <nav aria-label="Footer navigation">{links.map(link => <a key={link.href} href={link.href}>{link.label}<ArrowUpRight size={15} aria-hidden="true" /></a>)}</nav>
        </div>
        <div className="adc-footer-bottom"><span>© ADC — Agricultural Development Company</span><span>Rooted in nature. Driven by expertise.</span></div>
      </div>
    </footer>
  );
}
