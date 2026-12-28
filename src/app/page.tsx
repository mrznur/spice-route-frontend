import { PublicOnlyRoute } from "@/components/auth/PublicOnlyRoute";
import { SectionFrame } from "@/components/landing/SectionFrame";
import { SiteHeader } from "@/components/landing/sections/SiteHeader";
import { SiteFooter } from "@/components/landing/sections/SiteFooter";
import { Hero } from "@/components/landing/sections/Hero";
import { TrustBar } from "@/components/landing/sections/TrustBar";
import { FeatureShowcase } from "@/components/landing/sections/FeatureShowcase";
import { AnalyticsShowcase } from "@/components/landing/sections/AnalyticsShowcase";
import { AIInsightsShowcase } from "@/components/landing/sections/AIInsightsShowcase";
import { BranchManagementShowcase } from "@/components/landing/sections/BranchManagementShowcase";
import { FaqSection } from "@/components/landing/sections/FaqSection";
import PricingSection from "@/components/landing/sections/PricingSection";
import { CtaSection } from "@/components/landing/sections/CtaSection";

export default function LandingPage() {
  return (
    <PublicOnlyRoute>
      <div className="min-h-screen bg-[#F2F2F2] text-[#111111]">
        <SiteHeader />
        <main>
          <SectionFrame horizontal><Hero /></SectionFrame>
          <SectionFrame horizontal><TrustBar /></SectionFrame>
          <SectionFrame><FeatureShowcase /></SectionFrame>
          <SectionFrame><AnalyticsShowcase /></SectionFrame>
          <SectionFrame><AIInsightsShowcase /></SectionFrame>
          <SectionFrame><BranchManagementShowcase /></SectionFrame>
          <SectionFrame><FaqSection /></SectionFrame>
          <SectionFrame><PricingSection /></SectionFrame>
          <SectionFrame horizontal><CtaSection /></SectionFrame>
        </main>
        <SectionFrame horizontal><SiteFooter /></SectionFrame>
      </div>
    </PublicOnlyRoute>
  );
}
