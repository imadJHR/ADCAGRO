"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { tr, type Locale } from "@/lib/i18n";
import { siteNavigation, sitePath, type SiteRoute } from "@/lib/content/navigation";
import "./navigation.css";

export default function Header({ locale, route = "/" }: { locale: Locale; route?: SiteRoute }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileActivities, setMobileActivities] = useState(route.startsWith("/activities/"));
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const desktopToggle = useRef<HTMLButtonElement>(null);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const nav = siteNavigation(locale, route);
  const close = () => { setMenuOpen(false); setDesktopOpen(false); };

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1200px)");
    const onBreakpoint = () => { setMenuOpen(false); setDesktopOpen(false); };
    query.addEventListener("change", onBreakpoint);
    return () => query.removeEventListener("change", onBreakpoint);
  }, []);

  useEffect(() => {
    if (!menuOpen && !desktopOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (desktopOpen) {
        setDesktopOpen(false);
        desktopToggle.current?.focus();
      } else if (menuOpen) {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (desktopOpen && !desktopRef.current?.contains(event.target)) setDesktopOpen(false);
      if (menuOpen && !headerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen, desktopOpen]);

  const pageLink = (link: {href:string; label:string; current:boolean}, mobile = false) => (
    <Link key={link.href} prefetch={false} href={link.href} onClick={close}
      className={mobile ? "adc-header-mobile-link" : "adc-nav-link"}
      aria-current={link.current ? "page" : undefined}>
      <span>{link.label}</span>
      {mobile && <ArrowUpRight size={19} strokeWidth={1.5} aria-hidden="true" />}
    </Link>
  );

  return (
    <header ref={headerRef} className="adc-header adc-site-navigation" data-route={route === "/" ? "home" : "corporate"}>
      <div className="adc-container adc-header-inner">
        <nav aria-label={tr(locale, "Main navigation")} className="adc-header-desktop-nav">
          {pageLink(nav.home)}
          {pageLink(nav.about)}
          <div ref={desktopRef} className="adc-nav-disclosure"
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setDesktopOpen(false); }}>
            <div className="adc-nav-parent" data-active={nav.activities.section || undefined}>
              {pageLink(nav.activities)}
              <button ref={desktopToggle} type="button" className="adc-nav-chevron"
                aria-label={nav.disclosureLabel} aria-expanded={desktopOpen} aria-controls="adc-activities-desktop"
                onClick={() => setDesktopOpen(open => !open)}>
                <ChevronDown size={15} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>
            <div id="adc-activities-desktop" className="adc-nav-dropdown" hidden={!desktopOpen}>
              {nav.children.map(child => <Link key={child.href} prefetch={false} href={child.href} onClick={close}
                aria-current={child.current ? "page" : undefined}>
                <span>{child.label}</span><ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>)}
            </div>
          </div>
        </nav>

        <button ref={toggleRef} type="button" aria-label={tr(locale, menuOpen ? "Close menu" : "Open menu")}
          aria-expanded={menuOpen} aria-controls="adc-site-mobile-menu" className="adc-header-toggle"
          onClick={() => setMenuOpen(open => !open)}>
          {menuOpen ? <X size={24} strokeWidth={1.6} aria-hidden="true" /> : <Menu size={24} strokeWidth={1.6} aria-hidden="true" />}
        </button>

        <Link prefetch={false} href={nav.home.href} aria-label={tr(locale, "ADC — Home")} className="adc-header-logo" onClick={close}>
          <Image src="/brand/logo-header-holding.png" alt={tr(locale, "Agricultural Development Company")}
            width={640} height={468} sizes="(min-width: 1200px) 93px, (max-width: 359px) 74px, 80px"
            loading="eager" className="adc-header-logo-image" />
        </Link>

        <div className="adc-header-right">
          <nav aria-label={tr(locale, "Secondary navigation")} className="adc-header-desktop-nav">
            {pageLink(nav.products)}{pageLink(nav.contact)}
          </nav>
          <div className="adc-header-language" role="group" aria-label={tr(locale, "Language")}>
            <Link prefetch={false} href={sitePath("ar", route)} lang="ar" hrefLang="ar" aria-current={locale === "ar" ? "page" : undefined} aria-label="AR — العربية" onClick={close}>AR</Link>
            <span className="adc-header-language-divider" aria-hidden="true" />
            <Link prefetch={false} href={sitePath("en", route)} lang="en" hrefLang="en" aria-current={locale === "en" ? "page" : undefined} aria-label="EN — English" onClick={close}>EN</Link>
          </div>
        </div>
      </div>
      <nav id="adc-site-mobile-menu" aria-label={tr(locale, "Mobile navigation")} hidden={!menuOpen} className="adc-container adc-header-mobile-menu">
        {pageLink(nav.home, true)}
        {pageLink(nav.about, true)}
        <div className="adc-nav-mobile-group">
          <div className="adc-nav-mobile-parent" data-active={nav.activities.section || undefined}>
            <Link prefetch={false} href={nav.activities.href} onClick={close} aria-current={nav.activities.current ? "page" : undefined}>{nav.activities.label}</Link>
            <button ref={mobileToggle} type="button" className="adc-nav-chevron" aria-label={nav.disclosureLabel}
              aria-expanded={mobileActivities} aria-controls="adc-activities-mobile" onClick={() => setMobileActivities(open => !open)}>
              <ChevronDown size={22} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
          <div className="adc-nav-mobile-children" id="adc-activities-mobile" hidden={!mobileActivities}>
            {nav.children.map(child => <Link key={child.href} prefetch={false} href={child.href} onClick={close} aria-current={child.current ? "page" : undefined}>
              <span>{child.label}</span><ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </Link>)}
          </div>
        </div>
        {pageLink(nav.products, true)}
        {pageLink(nav.contact, true)}
        <p className="adc-header-mobile-signature">{tr(locale, "Agricultural Development Company")}</p>
      </nav>
    </header>
  );
}
