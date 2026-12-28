"use client";

import {
  Activity,
  BrainCircuit,
  Lightbulb,
  MessageSquareText,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";

const insightItems = [
  { label: "Positive feedback", detail: "What guests appreciate", icon: ThumbsUp, tone: "text-[#438A3B]" },
  { label: "Areas to improve", detail: "Things guests would change", icon: ThumbsDown, tone: "text-[#B84E08]" },
  { label: "Common topics", detail: "Feedback mentioned often", icon: Activity, tone: "text-[#438A3B]" },
  { label: "Team follow-up", detail: "Points worth reviewing", icon: Lightbulb, tone: "text-[#EC6608]" },
];

export function AIInsightsShowcase() {
  return (
    <section className="relative overflow-hidden border-b border-[#DEDEE3] bg-[#F1F1F2] py-16 text-[#171717] sm:py-20 lg:py-24">
      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 border border-[#6CA962]/30 bg-[#53A548]/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#438A3B]">
              Guest feedback overview
            </div>
            <h2 className="max-w-lg text-3xl font-semibold leading-[1.1] tracking-[-0.045em] text-[#171717] sm:text-4xl lg:text-[2.9rem]">
              Understand what guests <span className="text-[#438A3B]">think and experience.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#404040] sm:text-base">
              Bring guest comments together in one place, see what is working well, and identify areas your team may want to improve.
            </p>
            <div className="mt-8 space-y-5">
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#DEDEE3] bg-[#53A548]/[0.06] text-[#438A3B]"><MessageSquareText size={16} /></span>
                <div><h3 className="text-sm font-semibold text-[#171717]">Guest comments in one place</h3><p className="mt-1 text-sm leading-6 text-[#666666]">Keep feedback organized so your team can review it easily.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#DEDEE3] bg-[#53A548]/[0.06] text-[#438A3B]"><BrainCircuit size={16} /></span>
                <div><h3 className="text-sm font-semibold text-[#171717]">See common topics</h3><p className="mt-1 text-sm leading-6 text-[#666666]">Notice the subjects guests mention most often.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#DEDEE3] bg-[#53A548]/[0.06] text-[#438A3B]"><Lightbulb size={16} /></span>
                <div><h3 className="text-sm font-semibold text-[#171717]">Review areas to improve</h3><p className="mt-1 text-sm leading-6 text-[#666666]">Help your team decide what may need attention.</p></div>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#438A3B]">Guest feedback at a glance</span>
              <span className="text-[9px] text-[#666666]">Example overview · Not live data</span>
            </div>
            <div className="overflow-hidden border border-[#DEDEE3] bg-white shadow-[0_16px_48px_rgba(23,23,23,0.08)]">
              <div className="grid grid-cols-2 sm:grid-cols-4">
                {insightItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className={`min-w-0 border-[#DEDEE3] px-3 py-3.5 sm:px-4 ${index % 2 === 1 ? "border-l" : ""} ${index > 1 ? "border-t sm:border-t-0" : ""} ${index === 2 ? "sm:border-l" : ""}`}>
                      <div className={`mb-2 flex items-center gap-1.5 text-[9px] font-semibold ${item.tone}`}><Icon size={12} />{item.label}</div>
                      <p className="text-[9px] leading-4 text-[#404040]">{item.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[9px] text-[#666666]">
              <span className="text-[#666666]">A simple summary of guest comments and common topics.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
