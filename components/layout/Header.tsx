"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";

const leftLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Our Activities", href: "#farm-management" },
];

const rightLinks = [
  { label: "Our Products", href: "#products" },
  { label: "Contact", href: "#contact" },
];

const links = [...leftLinks, ...rightLinks];

export default function Header({ locale }: { locale: Locale }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const desktop = window.matchMedia("(min-width: 1200px)");
    const onResize = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (menuRef.current?.contains(event.target) ||
          toggleRef.current?.contains(event.target)) return;
      setMenuOpen(false);
    };

    desktop.addEventListener("change", onResize);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      desktop.removeEventListener("change", onResize);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header className="adc-header absolute inset-x-0 top-0 z-50 text-adc-dark">
      <div className="adc-container adc-header-inner">
        <nav aria-label={tr(locale, "Main navigation")} className="adc-header-desktop-nav">
          {leftLinks.map((link) => (
            <a key={link.href} href={link.href} className="adc-nav-link">
              {tr(locale, link.label)}
            </a>
          ))}
        </nav>

        <button
          ref={toggleRef}
          type="button"
          aria-label={tr(locale, menuOpen ? "Close menu" : "Open menu")}
          aria-expanded={menuOpen}
          aria-controls="adc-mobile-menu"
          className="adc-header-toggle"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} strokeWidth={1.6} /> : <Menu size={24} strokeWidth={1.6} />}
        </button>

        <a href="#home" aria-label={tr(locale, "ADC — Home")} className="adc-header-logo" onClick={() => setMenuOpen(false)}>
          <Image
            src="/brand/logo-header.png"
            alt={tr(locale, "Agricultural Development Company")}
            width={640}
            height={468}
            sizes="(min-width: 1200px) 93px, (max-width: 359px) 74px, 80px"
            priority
            className="adc-header-logo-image"
          />
        </a>

        <div className="adc-header-right">
          <nav aria-label={tr(locale, "Secondary navigation")} className="adc-header-desktop-nav">
            {rightLinks.map((link) => (
              <a key={link.href} href={link.href} className="adc-nav-link">
                {tr(locale, link.label)}
              </a>
            ))}
          </nav>

          <div className="adc-header-language" role="group" aria-label={tr(locale, "Language")}>
            <Link prefetch={false} href="/" lang="ar" hrefLang="ar" aria-current={locale === "ar" ? "page" : undefined} aria-label="AR — العربية">AR</Link>
            <span className="adc-header-language-divider" aria-hidden="true" />
            <Link prefetch={false} href="/en" lang="en" hrefLang="en" aria-current={locale === "en" ? "page" : undefined} aria-label="EN — English">EN</Link>
          </div>
        </div>
      </div>

      <nav
        ref={menuRef}
        id="adc-mobile-menu"
        aria-label={tr(locale, "Mobile navigation")}
        hidden={!menuOpen}
        className="adc-container adc-header-mobile-menu"
      >
        {links.map((link, index) => (
          <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="adc-header-mobile-link">
            <span className="adc-header-mobile-index">{String(index + 1).padStart(2, "0")}</span>
            <span>{tr(locale, link.label)}</span>
            <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" />
          </a>
        ))}
        <p className="adc-header-mobile-signature">{tr(locale, "Agricultural Development Company")}</p>
      </nav>
    </header>
  );
}
