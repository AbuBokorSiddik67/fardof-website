"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ButtonLink, Container } from "../ui";
import { BrandLogo } from "./BrandLogo";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Contact", href: "/contact" },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu whenever the route changes (e.g. browser back/forward).
  // Adjusting state during render is the React-recommended pattern for reacting
  // to a changed prop, and avoids an extra effect-driven render pass.
  const [previousPathname, setPreviousPathname] = useState(pathname);
  if (previousPathname !== pathname) {
    setPreviousPathname(pathname);
    setMobileMenuOpen(false);
  }

  // Support keyboard users: Escape closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <Container>
        <div className="relative flex h-16 items-center justify-between">
          {/* Logo */}
          <BrandLogo priority className="text-slate-900" />

          {/* Desktop Navigation */}
          <nav
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex"
            aria-label="Main Navigation"
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative text-sm font-medium transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] ${
                    isActive ? "font-semibold text-brand" : "text-slate-600 hover:text-slate-900"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {link.name}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="nav-indicator absolute -bottom-2 left-0 right-0 h-0.5 rounded-full bg-brand"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* CTA Button */}
          <div className="hidden md:flex items-center">
            <ButtonLink href="/contact" className="shadow-sm hover:shadow-md">
              Get in Touch
            </ButtonLink>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="p-2 rounded-lg text-slate-600 transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:bg-slate-100 hover:text-slate-900 active:bg-slate-100"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
              >
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            className="mobile-nav-enter md:hidden py-4 border-t border-slate-100 space-y-2"
            aria-label="Mobile Navigation"
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] ${
                    isActive
                      ? "bg-brand-soft text-brand"
                      : "text-slate-700 hover:bg-slate-50 active:bg-slate-100"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {link.name}
                </Link>
              );
            })}
            <div className="pt-2">
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center px-4 py-2 text-base font-medium text-white bg-brand rounded-lg transition-[background-color,border-color,color,box-shadow,translate] duration-[var(--motion-base)] ease-[var(--ease-standard)] hover:bg-brand-hover active:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Get in Touch
              </Link>
            </div>
          </nav>
        )}
      </Container>
    </header>
  );
}
