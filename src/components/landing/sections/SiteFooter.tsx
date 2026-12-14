
import Image from 'next/image';
import Link from 'next/link';

const footerLinks = {
  product: [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
  ],
  account: [
    { label: 'Log in', href: '/login' },
    { label: 'Start free trial', href: '/register?plan=GROWTH&action=TRIAL' },
  ],
};

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="relative"
      style={{
        background: 'var(--ds-bg)',
        borderTop: '1px solid var(--ds-border)',
      }}
    >
      {/* Decorative top border */}
      <div
        className="h-1 w-full"
        style={{
          background:
            'linear-gradient(90deg, transparent, var(--ds-accent), transparent)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-16">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="inline-block mb-5"
              aria-label="SpiceRoute home"
            >
              <Image
                src="/spice-route-logo.webp"
                alt="SpiceRoute"
                width={160}
                height={82}
                className="w-36 h-auto object-contain"
                style={{ opacity: 0.95 }}
              />
            </Link>

            <p
              className="text-sm sm:text-base leading-relaxed max-w-sm"
              style={{ color: 'var(--ds-text-2)' }}
            >
              A restaurant feedback platform helping restaurants listen to
              guests, understand customer experiences, improve service, and
              make better business decisions.
            </p>
          </div>

          {/* Product navigation */}
          <nav aria-label="Product navigation">
            <h4
              className="font-semibold mb-5"
              style={{ color: 'var(--ds-text)' }}
            >
              Product
            </h4>

            <ul className="space-y-4">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm transition-colors hover:text-[var(--ds-accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-accent)]"
                    style={{ color: 'var(--ds-text-2)' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account navigation */}
          <nav aria-label="Account navigation">
            <h4
              className="font-semibold mb-5"
              style={{ color: 'var(--ds-text)' }}
            >
              Account
            </h4>

            <ul className="space-y-4">
              {footerLinks.account.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm transition-colors hover:text-[var(--ds-accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-accent)]"
                    style={{ color: 'var(--ds-text-2)' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom section */}
        <div
          className="mt-12 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderTop: '1px solid var(--ds-border)' }}
        >
          <div className="text-center sm:text-left">
            <p
              className="font-medium text-sm"
              style={{ color: 'var(--ds-text)' }}
            >
              SpiceRoute
            </p>

            <p
              className="text-xs mt-1"
              style={{ color: 'var(--ds-text-3)' }}
            >
              © {currentYear} SpiceRoute. All rights reserved.
            </p>
          </div>

          <Link
            href="/"
            aria-label="Back to SpiceRoute home"
            className="text-xs transition-colors hover:text-[var(--ds-accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-accent)]"
            style={{ color: 'var(--ds-text-3)' }}
          >
            Built for better restaurant experiences.
          </Link>
        </div>
      </div>
    </footer>
  );
}
