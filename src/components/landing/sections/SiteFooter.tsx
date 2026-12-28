import Image from "next/image";
import Link from "next/link";

const footerLinks = {
  product: [
    { label: "Product tour", href: "#features" },
    { label: "How it works", href: "#features" },
    { label: "Features", href: "#features" },
  ],
  account: [
    { label: "Pricing", href: "#pricing" },
    { label: "Log in", href: "/login" },
    {
      label: "Start free trial",
      href: "/register?plan=GROWTH&action=TRIAL",
    },
  ],
  help: [
    { label: "FAQ", href: "#faq" },
    { label: "Help center", href: "#faq" },
  ],
};

const linkClass =
  "text-xs text-[#686779] transition-colors hover:text-[#29273A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29273A]";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#D2D0D8] bg-[#F2F2F2]">
      <div className="mx-auto max-w-[1360px] px-5 py-9 sm:px-8 sm:py-10">
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4 lg:grid-cols-5 lg:gap-10">
          {/* Brand */}
          <div className="col-span-2">
            <Link
              href="/"
              aria-label="SpiceRoute home"
              className="inline-flex rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29273A]"
            >
              <Image
                src="/spice-route-logo.webp"
                alt="SpiceRoute"
                width={160}
                height={82}
                className="h-auto w-36 object-contain object-left"
              />
            </Link>

            <p className="mt-2 max-w-sm text-xs leading-5 text-[#686779]">
              Guest feedback and branch management for restaurants.
            </p>
          </div>

          {/* Product */}
          <nav aria-label="Product navigation">
            <h4 className="mb-3 text-xs font-semibold text-[#29273A]">
              Product
            </h4>

            <ul className="space-y-2.5">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account */}
          <nav aria-label="Account navigation">
            <h4 className="mb-3 text-xs font-semibold text-[#29273A]">
              Account
            </h4>

            <ul className="space-y-2.5">
              {footerLinks.account.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav aria-label="Help navigation">
            <h4 className="mb-3 text-xs font-semibold text-[#29273A]">Help</h4>

            <ul className="space-y-2.5">
              {footerLinks.help.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Copyright */}
        {/* Full-width copyright divider */}
        <div className="relative mt-8 pt-5">
          {/* Full viewport horizontal line */}
          <div className="pointer-events-none absolute left-1/2 top-0 w-screen -translate-x-1/2 border-t border-[#AFAFAF]" />


          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-[#777587]">
              © {currentYear} SpiceRoute
            </p>

            <p className="text-[11px] text-[#777587]">
              Guest feedback and branch management for restaurants.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
