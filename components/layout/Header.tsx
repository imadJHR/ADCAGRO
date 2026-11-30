"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";

const leftLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Our Activities", href: "#activities" },
];

const rightLinks = [
  { label: "Our Products", href: "#products" },
  { label: "Contact", href: "#contact" },
];

const links = [...leftLinks, ...rightLinks];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className="adc-header absolute inset-x-0 top-0 z-50 text-adc-dark"
    >
      <div
        className="
          adc-container adc-header-inner
          grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]
          items-center
          h-(--header-height)
        "
      >
        {/* Left navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 min-[1200px]:flex xl:gap-12"
        >
          {leftLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="adc-nav-link"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="adc-mobile-menu"
          className="flex size-11 items-center justify-start min-[1200px]:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        {/* Centered logo */}
        <a
          href="#home"
          aria-label="ADC — Home"
          className="relative z-10 justify-self-center"
        >
          <Image
            src="/brand/logo.svg"
            alt="Agricultural Development Company"
            width={92}
            height={70}
            priority
            className="h-[52px] w-auto min-[1200px]:h-[64px]"
          />
        </a>

        {/* Right navigation */}
        <div className="flex items-center justify-end gap-8 xl:gap-12">
          <nav
            aria-label="Secondary navigation"
            className="hidden items-center gap-8 min-[1200px]:flex xl:gap-12"
          >
            {rightLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="adc-nav-link"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Language selector */}
          <div
            className="
              flex items-center gap-3
              text-xs font-medium
              min-[1200px]:border-l min-[1200px]:border-adc-dark/20 min-[1200px]:pl-6
            "
          >
            <span aria-current="true">EN</span>

            <button
              type="button"
              disabled
              aria-label="Arabic — coming soon"
              className="opacity-40 disabled:cursor-default"
            >
              AR
            </button>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav
        id="adc-mobile-menu"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
        className="
          adc-container adc-header-mobile-menu
          bg-adc-ivory
          border-t border-adc-dark/10
          py-10
          min-[1200px]:hidden
        "
      >
        <div className="flex flex-col gap-6">
          {links.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="
                flex items-center gap-5
                text-3xl font-medium tracking-tight
              "
            >
              <span className="text-xs text-adc-olive">
                0{index + 1}
              </span>

              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}