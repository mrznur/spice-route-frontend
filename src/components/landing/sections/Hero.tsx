'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  QrCode,
  Sparkles,
  Star,
  BarChart3,
} from 'lucide-react';

const demoSteps = [
  {
    title: 'Guest scans the QR code',
    description:
      'Guests scan the table QR code and open your restaurant feedback form directly in their browser.',
    icon: QrCode,
    label: 'Scan and open',
  },
  {
    title: 'Rates the experience',
    description:
      'Guests leave a simple 1–5 star rating and can add an optional comment about their experience.',
    icon: Star,
    label: 'Rate the experience',
  },
  {
    title: 'Feedback reaches your dashboard',
    description:
      'Review guest ratings and comments in one place, with feedback organized for your restaurant.',
    icon: MessageSquare,
    label: 'Review feedback',
  },
  {
    title: 'Understand recurring feedback',
    description:
      'Use your feedback data to identify patterns. AI summaries are available when enabled and supported.',
    icon: BarChart3,
    label: 'Find useful insights',
  },
];

const floatingFeatures = [
  { icon: CheckCircle2, label: 'No app download' },
  { icon: Star, label: 'Simple 1–5 ratings' },
  { icon: MessageSquare, label: 'Feedback in one place' },
  { icon: Sparkles, label: 'AI summaries when enabled' },
];

function PhoneScreenContent({ index }: { index: number }) {
  const step = demoSteps[index];
  const StepIcon = step.icon;

  return (
    <div className="flex h-full flex-col items-center justify-center px-7 py-8 text-center">
      <div
        className="mb-8 flex h-28 w-28 items-center justify-center rounded-2xl"
        style={{
          background: 'var(--ds-accent)',
          boxShadow: '0 0 45px rgba(122, 14, 34, 0.35)',
        }}
      >
        <StepIcon className="h-14 w-14 text-white" strokeWidth={1.6} />
      </div>

      <span
        className="mb-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
        style={{
          background: 'var(--ds-accent-muted)',
          color: 'var(--ds-accent-text)',
        }}
      >
        Step {index + 1} of {demoSteps.length}
      </span>

      <h3
        className="mb-3 text-xl font-bold"
        style={{ color: 'var(--ds-text)' }}
      >
        {step.title}
      </h3>

      <p
        className="max-w-[230px] text-sm leading-relaxed"
        style={{ color: 'var(--ds-text-2)' }}
      >
        {step.description}
      </p>
    </div>
  );
}

function PhoneCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const next = useCallback(() => {
    setCurrentIndex((previous) => (previous + 1) % demoSteps.length);
  }, []);

  const previous = useCallback(() => {
    setCurrentIndex(
      (current) => (current - 1 + demoSteps.length) % demoSteps.length
    );
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updatePreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);

    return () => {
      mediaQuery.removeEventListener('change', updatePreference);
    };
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const interval = window.setInterval(next, 5000);

    return () => window.clearInterval(interval);
  }, [next, isPaused, prefersReducedMotion]);

  return (
    <div
      className="relative z-10 mx-auto w-full max-w-[360px]"
      role="region"
      aria-roledescription="carousel"
      aria-label="How SpiceRoute works"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget as Node | null
          )
        ) {
          setIsPaused(false);
        }
      }}
    >
      {/* Phone frame */}
      <div
        className="relative aspect-[9/17.5] overflow-hidden rounded-[34px] p-2"
        style={{
          background: '#090909',
          border: '1px solid #292929',
          boxShadow:
            '0 25px 80px rgba(0,0,0,0.55), 0 0 90px rgba(122,14,34,0.13)',
        }}
      >
        {/* Phone camera / speaker */}
        <div
          className="absolute left-1/2 top-3 z-20 h-5 w-20 -translate-x-1/2 rounded-full"
          style={{ background: '#000' }}
          aria-hidden="true"
        />

        <div
          className="relative h-full overflow-hidden rounded-[27px]"
          style={{ background: '#101010' }}
        >
          {/* Demo content */}
          <div
            className="flex h-full"
            style={{
              transform: `translateX(-${currentIndex * 100}%)`,
              transition: prefersReducedMotion
                ? 'none'
                : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {demoSteps.map((step, index) => (
              <div
                key={step.title}
                className="h-full w-full shrink-0"
                aria-hidden={currentIndex !== index}
              >
                <div
                  className="flex h-12 items-center justify-between border-b px-4 pt-2"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--ds-text-2)' }}
                  >
                    SpiceRoute
                  </span>

                  <span
                    className="text-[10px]"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    {index + 1}/{demoSteps.length}
                  </span>
                </div>

                <PhoneScreenContent index={index} />
              </div>
            ))}
          </div>
        </div>

        {/* Phone home indicator */}
        <div
          className="absolute bottom-3 left-1/2 h-1 w-20 -translate-x-1/2 rounded-full"
          style={{ background: 'rgba(255,255,255,0.35)' }}
          aria-hidden="true"
        />
      </div>

      {/* Carousel controls */}
      <div className="mt-6 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={previous}
          aria-label="Previous step"
          className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent-text)]"
          style={{
            border: '1px solid var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          {demoSteps.map((step, index) => (
            <button
              key={step.title}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Show step ${index + 1}: ${step.label}`}
              aria-current={currentIndex === index ? 'step' : undefined}
              className="h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent-text)]"
              style={{
                width: currentIndex === index ? 24 : 8,
                background:
                  currentIndex === index
                    ? 'var(--ds-accent-text)'
                    : 'var(--ds-text-3)',
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next step"
          className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent-text)]"
          style={{
            border: '1px solid var(--ds-border)',
            color: 'var(--ds-text)',
          }}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section
      id="landing-hero"
      className="relative flex min-h-[85vh] items-center overflow-hidden"
      style={{ background: 'var(--ds-bg)' }}
    >
      {/* Background accents */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(650px circle at 15% 15%, rgba(122,14,34,0.16), transparent 65%)',
        }}
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(500px circle at 90% 80%, rgba(245,124,0,0.06), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          {/* Hero copy */}
          <div className="relative z-10">
            <div
              className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold"
              style={{
                background: 'var(--ds-accent-muted)',
                borderColor: 'var(--ds-border)',
                color: 'var(--ds-accent-text)',
              }}
            >
              <Sparkles className="h-4 w-4" />
              Guest feedback, made simple
            </div>

            <h1
              className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: 'var(--ds-text)' }}
            >
              Turn guest feedback into{' '}
              <span style={{ color: 'var(--ds-accent-text)' }}>
                better restaurant experiences.
              </span>
            </h1>

            <p
              className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg"
              style={{ color: 'var(--ds-text-2)' }}
            >
              Collect feedback through table QR codes, understand what guests
              think, and manage your restaurant feedback from one dashboard.
            </p>

            {/* CTAs */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register?plan=GROWTH&action=TRIAL"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                style={{
                  background: 'var(--ds-accent)',
                  color: '#fff',
                  boxShadow: '0 8px 28px rgba(122,14,34,0.25)',
                }}
              >
                Start your 14-day free trial
                <ChevronRight className="h-4 w-4" />
              </Link>

              <Link
                href="#demo"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent-text)]"
                style={{
                  borderColor: 'var(--ds-border)',
                  color: 'var(--ds-text)',
                }}
              >
                See how it works
              </Link>
            </div>

            <p
              className="mt-4 text-xs"
              style={{ color: 'var(--ds-text-3)' }}
            >
              No app download required for guests.
            </p>

            {/* Product capabilities */}
            <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              {floatingFeatures.map((feature) => {
                const FeatureIcon = feature.icon;

                return (
                  <div
                    key={feature.label}
                    className="flex items-center gap-3"
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        background: 'var(--ds-accent-muted)',
                        color: 'var(--ds-accent-text)',
                      }}
                    >
                      <FeatureIcon className="h-4 w-4" />
                    </div>

                    <span
                      className="text-sm font-medium"
                      style={{ color: 'var(--ds-text-2)' }}
                    >
                      {feature.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Phone demo */}
          <div className="relative z-10 mx-auto w-full max-w-[480px]">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              style={{ background: 'rgba(122,14,34,0.12)' }}
              aria-hidden="true"
            />

            <div className="relative">
              <div
                className="mb-7 text-center"
                style={{ color: 'var(--ds-text-2)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em]">
                  How it works
                </p>
                <p
                  className="mt-2 text-sm"
                  style={{ color: 'var(--ds-text-3)' }}
                >
                  A simple feedback journey, from table to dashboard.
                </p>
              </div>

              <PhoneCarousel />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}