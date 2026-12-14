
import Link from 'next/link';
import { NavLogo } from '@/components/landing/LandingMotion';

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-sidebar)]';

export function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: 'var(--ds-sidebar)',
        borderBottom: '1px solid var(--ds-border)',
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Spice Route home"
          className={`flex shrink-0 items-center rounded ${focusRing}`}
        >
          <NavLogo />
        </Link>

        <nav className="flex items-center gap-2" aria-label="Account">
          <Link
            href="/login"
            className={`rounded px-3 py-1.5 text-sm font-medium hover:border lp-btn-outline ${focusRing}`}
            style={{
              color: 'var(--ds-text-2)',
              transition: 'background 0.15s',
            }}
          >
            Log in
          </Link>

          <Link
            href="/register"
            className={`rounded px-3 py-1.5 text-sm font-semibold lp-btn-primary ${focusRing}`}
          >
            Get started free
          </Link>
        </nav>
      </div>
    </header>
  );
}
