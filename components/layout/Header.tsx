"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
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

export default function Header() {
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
        <nav aria-label="Main navigation" className="adc-header-desktop-nav">
          {leftLinks.map((link) => (
            <a key={link.href} href={link.href} className="adc-nav-link">
              {link.label}
            </a>
          ))}
        </nav>

        <button
          ref={toggleRef}
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="adc-mobile-menu"
          className="adc-header-toggle"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} strokeWidth={1.6} /> : <Menu size={24} strokeWidth={1.6} />}
        </button>

        <a href="#home" aria-label="ADC — Home" className="adc-header-logo" onClick={() => setMenuOpen(false)}>
          <Image
            src="/brand/logo-header.svg"
            alt="Agricultural Development Company"
            width={92}
            height={70}
            priority
            className="adc-header-logo-image"
          />
        </a>

        <div className="adc-header-right">
          <nav aria-label="Secondary navigation" className="adc-header-desktop-nav">
            {rightLinks.map((link) => (
              <a key={link.href} href={link.href} className="adc-nav-link">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="adc-header-language" aria-label="Language">
            <span aria-current="true">EN</span>
            <span className="adc-header-language-divider" aria-hidden="true" />
            <button type="button" disabled aria-label="Arabic — coming soon">AR</button>
          </div>
        </div>
      </div>

      <nav
        ref={menuRef}
        id="adc-mobile-menu"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
        className="adc-container adc-header-mobile-menu"
      >
        {links.map((link, index) => (
          <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="adc-header-mobile-link">
            <span className="adc-header-mobile-index">{String(index + 1).padStart(2, "0")}</span>
            <span>{link.label}</span>
            <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" />
          </a>
        ))}
        <p className="adc-header-mobile-signature">Agricultural Development Company</p>
      </nav>
    </header>
  );
}
