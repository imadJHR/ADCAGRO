import Image from "next/image";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { tr, type Locale } from "@/lib/i18n";
import { anchorHref, homePath } from "@/lib/content/about";
import { activityPath, corporatePath } from "@/lib/content/corporate-routes";
import type { SiteRoute } from "@/lib/content/navigation";
import "@/components/layout/footer.css";

/*
 * Corporate footer — reuses the homepage footer geometry and palette with
 * links that resolve from a corporate route back to the homepage chapters.
 */
export default function CorporateFooter({ locale, route = "/about" }: { locale: Locale; route?: SiteRoute }) {
  const home = route === "/";
  const top = home ? "#home" : "#adc-corp-top";
  const anchor = (hash: string) => home ? hash : anchorHref(locale, hash);
  const aboutHref = corporatePath(locale, "/about");

  const groups = [
    {
      title: "Company",
      links: [
        { label: "About ADC", href: aboutHref },
        { label: "Our vision", href: anchor("#vision") },
        { label: "Contact", href: anchor("#contact") },
      ],
    },
    {
      title: "Expertise",
      links: [
        { label: "Our Activities", href: corporatePath(locale, "/activities") },
        { label: "Farm management", href: activityPath(locale, "farm-management") },
        { label: "Agricultural drones", href: activityPath(locale, "agricultural-drones") },
        { label: "Agritech & Filahi", href: activityPath(locale, "agritech") },
      ],
    },
    {
      title: "Production",
      links: [
        { label: "Our crops", href: anchor("#products") },
        { label: "Export & supply chain", href: activityPath(locale, "export-supply") },
      ],
    },
  ];

  return (
    <footer className="adc-footer">
      <div className="adc-container adc-footer-inner">
        <div className="adc-footer-top">
          <div className="adc-footer-brand-block">
            <a href={home ? "#home" : homePath(locale)} className="adc-footer-brand" aria-label={tr(locale, "ADC — Home")}>
              <Image
                src="/brand/logo-footer-holding.png"
                alt={tr(locale, "Agricultural Development Company")}
                width={640}
                height={468}
                sizes="(max-width: 1111px) 100px, (min-width: 1600px) 144px, 9vw"
                loading="lazy"
              />
            </a>
            <p>
              {tr(locale, "Rooted in nature.")}
              <br />
              {tr(locale, "Driven by expertise.")}
            </p>
          </div>

          <nav aria-label={tr(locale, "Footer navigation")} className="adc-footer-nav">
            {groups.map((group) => (
              <div key={group.title} className="adc-footer-group">
                <h2>{tr(locale, group.title)}</h2>
                {group.links.map((link) => (
                  <a key={link.href} href={link.href}>
                    {tr(locale, link.label)}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="adc-footer-signature">
          <div>
            <span className="adc-footer-label">{tr(locale, "AGRICULTURAL DEVELOPMENT COMPANY")}</span>
            <p>
              {tr(locale, "From seed")} <span>{tr(locale, "to world.")}</span>
            </p>
          </div>
          <a href={top} className="adc-footer-back" aria-label={tr(locale, "Back to top")}>
            <ArrowUp size={27} strokeWidth={1.5} aria-hidden="true" />
            <span>{tr(locale, "Back to top")}</span>
          </a>
        </div>

        <div className="adc-footer-bottom">
          <span>{tr(locale, "© ADC — Agricultural Development Company")}</span>
          <span>adcagro.com</span>
        </div>
      </div>
    </footer>
  );
}
