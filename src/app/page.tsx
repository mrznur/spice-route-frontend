
"use client";

import { Suspense, lazy } from "react";
import { PublicOnlyRoute } from "@/components/auth/PublicOnlyRoute";
import { SiteHeader } from "@/components/landing/sections/SiteHeader";
import { SiteFooter } from "@/components/landing/sections/SiteFooter";

import { FeatureShowcase } from "@/components/landing/sections/FeatureShowcase";
import { AnalyticsShowcase } from "@/components/landing/sections/AnalyticsShowcase";
import { GuestRatingTrendShowcase } from "@/components/landing/sections/GuestRatingTrendShowcase";
import { AIInsightsShowcase } from "@/components/landing/sections/AIInsightsShowcase";
import { BranchManagementShowcase } from "@/components/landing/sections/BranchManagementShowcase";
import { FeedbackFlowSection } from "@/components/landing/sections/FeedbackFlowSection";
import { SectionFrame } from "@/components/landing/SectionFrame";

const Hero = lazy(() =>
  import("@/components/landing/sections/Hero").then((m) => ({
    default: m.Hero,
  })),
);

const TrustBar = lazy(() =>
  import("@/components/landing/sections/TrustBar").then((m) => ({
    default: m.TrustBar,
  })),
);

const FaqSection = lazy(() =>
  import("@/components/landing/sections/FaqSection").then((m) => ({
    default: m.FaqSection,
  })),
);

const PricingSection = lazy(
  () => import("@/components/landing/sections/PricingSection"),
);

const CtaSection = lazy(() =>
  import("@/components/landing/sections/CtaSection").then((m) => ({
    default: m.CtaSection,
  })),
);

interface SectionFallbackProps {
  name: string;
  minHeight: string;
}

function SectionFallback({ name, minHeight }: SectionFallbackProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${name}`}
      className="flex w-full items-center justify-center bg-[#F1F1F1]"
      style={{ minHeight }}
    >
      <div className="flex flex-col items-center gap-3">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#D2D0D8] border-t-[#7A0E22]" />
        <span className="text-xs font-medium tracking-wide text-[#777587]">
          Loading {name}
        </span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <PublicOnlyRoute>
      <div className="min-h-screen bg-[#F1F1F1] text-[#111111]">
        <SiteHeader />

        <main>
          <SectionFrame horizontal>
            <Suspense
              fallback={<SectionFallback name="SpiceRoute" minHeight="620px" />}
            >
              <Hero />
            </Suspense>
          </SectionFrame>

          <SectionFrame horizontal>
            <Suspense
              fallback={<SectionFallback name="Highlights" minHeight="140px" />}
            >
              <TrustBar />
            </Suspense>
          </SectionFrame>

          <SectionFrame>
            <FeatureShowcase />
          </SectionFrame>

          <SectionFrame>
            <AnalyticsShowcase />
          </SectionFrame>

          <SectionFrame>
            <GuestRatingTrendShowcase />
          </SectionFrame>

          <SectionFrame>
            <FeedbackFlowSection />
          </SectionFrame>

          <SectionFrame>
            <AIInsightsShowcase />
          </SectionFrame>

          <SectionFrame>
            <BranchManagementShowcase />
          </SectionFrame>

          <SectionFrame>
            <Suspense
              fallback={<SectionFallback name="FAQ" minHeight="450px" />}
            >
              <FaqSection />
            </Suspense>
          </SectionFrame>

          <SectionFrame>
            <Suspense
              fallback={<SectionFallback name="Pricing" minHeight="600px" />}
            >
              <PricingSection />
            </Suspense>
          </SectionFrame>

          <SectionFrame horizontal>
            <Suspense
              fallback={<SectionFallback name="Getting started" minHeight="250px" />}
            >
              <CtaSection />
            </Suspense>
          </SectionFrame>
        </main>

        <SectionFrame horizontal>
          <SiteFooter />
        </SectionFrame>
      </div>
    </PublicOnlyRoute>
  );
}
