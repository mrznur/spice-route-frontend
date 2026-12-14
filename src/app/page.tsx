'use client';

import { Suspense, lazy } from 'react';
import { PublicOnlyRoute } from '@/components/auth/PublicOnlyRoute';
import { SiteHeader } from '@/components/landing/sections/SiteHeader';
import { SiteFooter } from '@/components/landing/sections/SiteFooter';

const Hero = lazy(() => import('@/components/landing/sections/Hero').then(m => ({ default: m.Hero })));
const TrustBar = lazy(() => import('@/components/landing/sections/TrustBar').then(m => ({ default: m.TrustBar })));
const FeaturesSection = lazy(() => import('@/components/landing/sections/FeaturesSection').then(m => ({ default: m.FeaturesSection })));
const DemoSection = lazy(() => import('@/components/landing/sections/DemoSection').then(m => ({ default: m.DemoSection })));
const TestimonialsSection = lazy(() => import('@/components/landing/sections/TestimonialsSection').then(m => ({ default: m.TestimonialsSection })));
const PricingSection = lazy(() => import('@/components/landing/sections/PricingSection').then(m => ({ default: m.PricingSection })));
const CtaSection = lazy(() => import('@/components/landing/sections/CtaSection').then(m => ({ default: m.CtaSection })));

function SectionFallback({ name }: { name: string }) {
  return (
    <div style={{ minHeight: 300 }} className="flex items-center justify-center">
      <span className="text-sm" style={{ color: 'var(--ds-text-3)' }}>Loading {name}…</span>
    </div>
  );
}

export default function LandingPage() {
  return (
    <PublicOnlyRoute>
      <div className="min-h-screen" style={{ background: 'var(--ds-bg)' }}>
        <SiteHeader />
        <main>
          <Suspense fallback={<SectionFallback name="Hero" />}>
            <Hero />
          </Suspense>
          <Suspense fallback={<SectionFallback name="TrustBar" />}>
            <TrustBar />
          </Suspense>
          <Suspense fallback={<SectionFallback name="Features" />}>
            <FeaturesSection />
          </Suspense>
          <Suspense fallback={<SectionFallback name="Demo" />}>
            <DemoSection />
          </Suspense>
          <Suspense fallback={<SectionFallback name="Testimonials" />}>
            <TestimonialsSection />
          </Suspense>
          <Suspense fallback={<SectionFallback name="Pricing" />}>
            <PricingSection />
          </Suspense>
          <Suspense fallback={<SectionFallback name="CTA" />}>
            <CtaSection />
          </Suspense>
        </main>
        <SiteFooter />
      </div>
    </PublicOnlyRoute>
  );
}