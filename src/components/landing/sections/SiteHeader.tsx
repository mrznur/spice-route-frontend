'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { NavLogo } from '@/components/landing/LandingMotion';

const links = [
  ['Product', '#features'],
  ['How it works', '#how-it-works'],
  ['Pricing', '#pricing'],
  ['FAQ', '#faq'],
  ['Resources', '#resources'],
];

const navLink =
  'inline-flex h-full shrink-0 items-center justify-center border-l border-[#AFAFAF] px-2.5 text-[11px] font-medium text-[#111111] transition-colors hover:bg-white hover:text-[#111111] focus-visible:relative focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#111111] lg:px-3 lg:text-[12px]';

const mobileNavLink =
  'block border-b border-[#AFAFAF] px-4 py-3 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F1F1F1] last:border-b-0';

function HeaderSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-20 bg-[#F1F1F1] transition-opacity duration-300 ease-out motion-reduce:transition-none"
    >
      <div className="flex h-7 items-center justify-center border-b border-[#AFAFAF]">
        <div className="h-2.5 w-52 animate-pulse rounded-full bg-[#E2E1E6]" />
      </div>

      <div className="mx-auto flex h-[58px] max-w-[1360px] items-center justify-between gap-3 px-5 sm:px-8">
        <div className="h-9 w-[100px] animate-pulse rounded-md bg-[#E2E1E6] sm:w-[110px]" />

        <div className="hidden h-full items-center md:flex">
          {links.map(([label]) => (
            <div
              key={label}
              className="flex h-full items-center border-l border-[#AFAFAF] px-3"
            >
              <div className="h-3 w-12 animate-pulse rounded-full bg-[#E2E1E6]" />
            </div>
          ))}
          <div className="h-full border-l border-r border-[#AFAFAF]" />
        </div>

        <div className="flex items-center gap-2">
          <div className="h-8 w-14 animate-pulse rounded-sm bg-[#E2E1E6]" />
          <div className="h-8 w-24 animate-pulse rounded-sm bg-[#E2E1E6]" />
        </div>
      </div>
    </div>
  );
}

function HeaderFrame() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-full max-w-[1360px] -translate-x-1/2"
    >
      {/* Side guides */}
      <div className="absolute inset-y-0 left-3 border-l border-[#AFAFAF] sm:left-5" />
      <div className="absolute inset-y-0 right-3 border-r border-[#AFAFAF] sm:right-5" />

      {/* Outer horizontal frame */}
      <div className="absolute left-0 right-0 top-0 border-t border-[#AFAFAF]" />
      <div className="absolute bottom-0 left-0 right-0 border-b border-[#AFAFAF]" />

      {/* Four circular corner markers */}
      <div className="absolute left-3 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:left-5" />
      <div className="absolute right-3 top-0 h-2 w-2 translate-x-1/2 -translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:right-5" />
      <div className="absolute bottom-0 left-3 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:left-5" />
      <div className="absolute bottom-0 right-3 h-2 w-2 translate-x-1/2 translate-y-1/2 rounded-full border border-[#AFAFAF] bg-[#F1F1F1] sm:right-5" />
    </div>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setReady(true), 350);
    return () => window.clearTimeout(timeout);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-[100] border-b border-[#AFAFAF] bg-[#F1F1F1]">
      {!ready && <HeaderSkeleton />}

      <div
        className={`transition-opacity duration-500 ease-out motion-reduce:transition-none ${
          ready ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!ready}
      >
        {/* Announcement strip */}
        <div className="relative z-10 flex h-7 items-center justify-center border-b border-[#AFAFAF] px-4 text-center">
          <p className="text-[10px] text-[#333333]">
            Guest feedback, made simple.{' '}
            <Link
              href="#features"
              className="font-medium text-[#333333] underline underline-offset-2"
            >
              See how it works →
            </Link>
          </p>
        </div>

        {/* Main navigation */}
        <div className="relative z-10 mx-auto flex h-[52px] max-w-[1360px] items-center justify-between gap-2 px-5 sm:gap-4 sm:px-8">
          <Link
            href="/"
            aria-label="SpiceRoute home"
            className="flex shrink-0 items-center"
            onClick={closeMenu}
            tabIndex={ready ? 0 : -1}
          >
            <NavLogo />
          </Link>

          {/* Full-height rectangular navigation dividers */}
          <nav
            className="hidden h-full items-center md:flex"
            aria-label="Main navigation"
          >
            {links.map(([label, href], index) => (
              <Link
                key={label}
                href={href}
                className={`${navLink} ${
                  index === links.length - 1
                    ? 'border-r border-[#AFAFAF]'
                    : ''
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/login"
              onClick={closeMenu}
              className="inline-flex h-9 items-center justify-center border border-[#AFAFAF] sm:px-3 px-2.5 py-1.5 sm:text-[11px] text-[14px] font-medium text-[#111111] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              Log in
            </Link>

            <Link
              href="/register"
              onClick={closeMenu}
              className="inline-flex h-9 items-center justify-center bg-[#53A548] sm:px-3 px-2.5 sm:text-[11px] text-[14px] font-medium text-white transition-colors hover:bg-[#438A3B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#53A548]"
            >
              <span className="sm:hidden">Start free</span>
              <span className="hidden sm:inline">Get started free</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex h-8 w-8 items-center justify-center border border-[#AFAFAF] text-[#111111] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] md:hidden"
            >
              {menuOpen ? (
                <X size={17} aria-hidden="true" />
              ) : (
                <Menu size={17} aria-hidden="true" />
              )}
            </button>
          </div>

          {menuOpen && (
            <nav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              className="absolute left-5 right-5 top-full z-50 mt-1 overflow-hidden border border-[#AFAFAF] bg-[#E8E8E8] shadow-[0_12px_30px_rgba(35,32,48,0.10)] sm:left-8 sm:right-8 md:hidden"
            >
              {links.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  className={mobileNavLink}
                  onClick={closeMenu}
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>

      {/* Frame remains visible during loading and scrolling */}
      <HeaderFrame />
    </header>
  );
}
