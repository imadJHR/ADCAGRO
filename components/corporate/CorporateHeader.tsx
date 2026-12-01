"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { tr, type Locale } from "@/lib/i18n";
import { anchorHref, homePath } from "@/lib/content/about";
import { corporatePath, type CorporateRoute } from "@/lib/content/corporate-routes";

/*
 * Corporate header — same geometry, logo and behaviour as the homepage
 * header, but route-aware: the About entry is the current page and the
 * activity links resolve against the locale entry point.
 */
export default function CorporateHeader({ locale, route = "/about" }: { locale: Locale; route?: CorporateRoute }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  const aboutHref = corporatePath(locale, "/about");

  const primaryLinks = [
    { label: tr(locale, "Home"), href: homePath(locale) },
    { label: tr(locale, "About"), href: aboutHref, current: route === "/about" },
    { label: tr(locale, "Our Activities"), href: corporatePath(locale, "/activities"), current: route === "/activities" },
  ];

  const secondaryLinks = [
    { label: tr(locale, "Our Products"), href: anchorHref(locale, "#products") },
    { label: tr(locale, "Contact"), href: anchorHref(locale, "#contact") },
  ];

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
      if (menuRef.current?.contains(event.target) || toggleRef.current?.contains(event.target)) return;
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
    <header className="adc-header adc-corp-header">
      <div className="adc-container adc-header-inner">
        <nav aria-label={tr(locale, "Main navigation")} className="adc-header-desktop-nav">
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="adc-nav-link"
              aria-current={link.current ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          ref={toggleRef}
          type="button"
          aria-label={tr(locale, menuOpen ? "Close menu" : "Open menu")}
          aria-expanded={menuOpen}
          aria-controls="adc-corp-mobile-menu"
          className="adc-header-toggle"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} strokeWidth={1.6} /> : <Menu size={24} strokeWidth={1.6} />}
        </button>

        <Link href={homePath(locale)} aria-label={tr(locale, "ADC — Home")} className="adc-header-logo">
          <Image
            src="/brand/logo-header.png"
            alt={tr(locale, "Agricultural Development Company")}
            width={640}
            height={468}
            sizes="(min-width: 1200px) 93px, (max-width: 359px) 74px, 80px"
            loading="eager"
            className="adc-header-logo-image"
          />
        </Link>

        <div className="adc-header-right">
          <nav aria-label={tr(locale, "Secondary navigation")} className="adc-header-desktop-nav">
            {secondaryLinks.map((link) => (
              <Link key={link.href} href={link.href} className="adc-nav-link">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="adc-header-language" role="group" aria-label={tr(locale, "Language")}>
            <Link
              prefetch={false}
              href={corporatePath("ar", route)}
              lang="ar"
              hrefLang="ar"
              aria-current={locale === "ar" ? "page" : undefined}
              aria-label="AR — العربية"
            >
              AR
            </Link>
            <span className="adc-header-language-divider" aria-hidden="true" />
            <Link
              prefetch={false}
              href={corporatePath("en", route)}
              lang="en"
              hrefLang="en"
              aria-current={locale === "en" ? "page" : undefined}
              aria-label="EN — English"
            >
              EN
            </Link>
          </div>
        </div>
      </div>

      <nav
        ref={menuRef}
        id="adc-corp-mobile-menu"
        aria-label={tr(locale, "Mobile navigation")}
        hidden={!menuOpen}
        className="adc-container adc-header-mobile-menu"
      >
        {[...primaryLinks, ...secondaryLinks].map((link, index) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            className="adc-header-mobile-link"
            aria-current={"current" in link && link.current ? "page" : undefined}
          >
            <span className="adc-header-mobile-index">{String(index + 1).padStart(2, "0")}</span>
            <span>{link.label}</span>
            <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        ))}
        <p className="adc-header-mobile-signature">{tr(locale, "Agricultural Development Company")}</p>
      </nav>
    </header>
  );
}
