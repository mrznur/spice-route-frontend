import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from 'lucide-react';

import { FeedbackPhone } from '../hero/FeedbackPhone';
import { FeatureCarousel } from '../hero/FeatureCarousel';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#F2F2F2]">

      <div className="relative z-10 mx-auto grid max-w-[1360px] items-center gap-8 px-5 pb-12 pt-10 sm:gap-10 sm:px-8 sm:pb-16 sm:pt-16 lg:min-h-[520px] lg:grid-cols-[1fr_0.95fr] lg:gap-8 lg:pb-20 lg:pt-16">
        {/* Hero copy */}
        <div className="relative z-10 mx-auto w-full max-w-[550px] lg:mx-0">
          <p className="mb-4 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#333333] sm:mb-5 sm:text-[10px]">
            Guest feedback, made useful
          </p>

          <h1 className="max-w-[550px] text-[36px] font-semibold leading-[1.08] tracking-[-0.055em] text-[#111111] sm:text-[48px] lg:text-[59px]">
            Turn guest feedback into{' '}
            <span className="text-[#53A548]">better dining.</span>
          </h1>

          <p className="mt-5 max-w-[460px] text-[13px] leading-6 text-[#333333] sm:mt-6 sm:text-[15px] sm:leading-7">
            Give guests an easy way to share their experience. Bring feedback
            together, understand what matters and make better decisions for
            your restaurant.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 min-[420px]:flex-row sm:mt-7">
            <Link
              href="/register?plan=GROWTH&action=TRIAL"
              className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#53A548] px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#438A3B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#53A548] sm:min-h-12 sm:px-6 sm:text-[12px]"
            >
              Start your 14-day free trial <ArrowRight size={14} />
            </Link>

            <Link
              href="#features"
              className="inline-flex min-h-11 items-center justify-center gap-2 border border-[#AFAFAF] bg-transparent px-5 text-[11px] font-semibold text-[#111111] transition-colors hover:border-[#888888] hover:bg-white sm:min-h-12 sm:px-6 sm:text-[12px]"
            >
              See how it works <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[9px] text-[#333333] sm:mt-6 sm:gap-x-5 sm:text-[10px]">
            <span className="inline-flex items-center gap-1.5">
              <Check size={12} className="text-[#63845E]" />
              No app download for guests
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={12} className="text-[#63845E]" />
              English and Bengali
            </span>
          </div>
        </div>

        {/* Responsive product showcase */}
        <div className="mx-auto flex w-full min-w-0 max-w-[320px] flex-col items-center gap-4 sm:max-w-[420px] sm:gap-6 lg:grid lg:max-w-[560px] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-4">
          <div className="flex w-full justify-center">
            <FeedbackPhone />
          </div>

          <div className="flex w-full min-w-0 justify-center lg:justify-start">
            <FeatureCarousel />
          </div>
        </div>
      </div>
    </section>
  );
}
