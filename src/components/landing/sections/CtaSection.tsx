
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function CtaSection() {
  return (
    <section className="bg-[#F1F1F1] px-4 py-14 text-center sm:px-6 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <h2 className="text-2xl font-semibold tracking-tight text-[#2D2A3A] sm:text-3xl">
          Start collecting guest feedback.
        </h2>

        <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#616071] sm:text-base">
          Create your restaurant account, add a location and place a QR code on each table.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/register?plan=GROWTH&action=TRIAL"
            className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#53A548] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#438A3B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D2A3A] sm:text-sm"
          >
            Start your 14-day free trial
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href="/register"
            className="inline-flex min-h-10 items-center justify-center border border-[#3D3B4F] bg-transparent px-5 py-2.5 text-xs font-medium text-[#3D3B4F] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D2A3A] sm:text-sm"
          >
            Start free
          </Link>
        </div>
      </div>
    </section>
  );
}
