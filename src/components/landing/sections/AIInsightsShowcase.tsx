"use client";

import {
  Activity,
  ArrowUpRight,
  BrainCircuit,
  Lightbulb,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";

const signals = [
  { x1: 80, y1: 118, x2: 230, y2: 82 },
  { x1: 80, y1: 118, x2: 230, y2: 170 },
  { x1: 80, y1: 118, x2: 150, y2: 250 },
  { x1: 230, y1: 82, x2: 350, y2: 118 },
  { x1: 230, y1: 170, x2: 350, y2: 118 },
  { x1: 150, y1: 250, x2: 270, y2: 265 },
  { x1: 150, y1: 250, x2: 230, y2: 170 },
  { x1: 350, y1: 118, x2: 470, y2: 72 },
  { x1: 350, y1: 118, x2: 470, y2: 180 },
  { x1: 270, y1: 265, x2: 470, y2: 180 },
  { x1: 470, y1: 72, x2: 570, y2: 125 },
  { x1: 470, y1: 180, x2: 570, y2: 125 },
  { x1: 350, y1: 118, x2: 570, y2: 125 },
];

const nodes = [
  [80, 118, 5], [150, 250, 4], [230, 82, 5], [230, 170, 6],
  [270, 265, 4], [350, 118, 8], [470, 72, 5], [470, 180, 5],
  [570, 125, 6],
] as const;

const insightItems = [
  { label: "Guest praise", detail: "Food quality & welcoming service", icon: ThumbsUp, tone: "text-[#438A3B]" },
  { label: "Service friction", detail: "Longer-than-expected waiting", icon: ThumbsDown, tone: "text-[#B84E08]" },
  { label: "Recurring theme", detail: "Order waiting time", icon: Activity, tone: "text-[#438A3B]" },
  { label: "Suggested action", detail: "Review busy-period preparation", icon: Lightbulb, tone: "text-[#EC6608]" },
];

function NeuralNetwork() {
  return (
    <div className="relative min-h-[310px] overflow-hidden sm:min-h-[390px]" aria-label="Illustration of guest feedback signals moving through an AI neural network">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(83,165,72,0.19),transparent_55%)]" />
      <div className="absolute left-1/2 top-1/2 h-[210px] w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#53A548]/15 sm:h-[270px] sm:w-[270px]" />
      <div className="absolute left-1/2 top-1/2 h-[160px] w-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#53A548]/25 motion-safe:animate-[spin_36s_linear_infinite] sm:h-[210px] sm:w-[210px]" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 650 330" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interconnected neural nodes and signal paths">
        <defs>
          <linearGradient id="sr-neural-line" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#53A548" stopOpacity=".12" />
            <stop offset="50%" stopColor="#8AD47B" stopOpacity=".9" />
            <stop offset="100%" stopColor="#53A548" stopOpacity=".16" />
          </linearGradient>
          <filter id="sr-neural-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {signals.map((line, index) => (
          <g key={index}>
            <line {...line} stroke="url(#sr-neural-line)" strokeWidth="1.2" />
            <circle r="2.5" fill="#EC6608" filter="url(#sr-neural-glow)">
              <animateMotion dur={`${3.5 + (index % 4) * 0.8}s`} repeatCount="indefinite" path={`M ${line.x1} ${line.y1} L ${line.x2} ${line.y2}`} />
            </circle>
          </g>
        ))}
        {nodes.map(([cx, cy, radius], index) => (
          <g key={index}>
            <circle cx={cx} cy={cy} r={radius + 7} fill="#53A548" opacity=".08" />
            <circle cx={cx} cy={cy} r={radius} fill={index === 5 ? "#EC6608" : "#53A548"} filter="url(#sr-neural-glow)" />
            <circle cx={cx} cy={cy} r={radius + 3} fill="none" stroke="#B4E9A9" strokeOpacity=".48" />
          </g>
        ))}
        <circle cx="350" cy="118" r="34" fill="none" stroke="#8BD77D" strokeOpacity=".24">
          <animate attributeName="r" values="27;43;27" dur="4s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values=".35;.04;.35" dur="4s" repeatCount="indefinite" />
        </circle>
      </svg>
      <div className="absolute left-[2%] top-[8%] flex items-center gap-2 border border-[#DEDEE3] bg-white/95 px-3 py-2 shadow-[0_8px_24px_rgba(23,23,23,0.08)] backdrop-blur">
        <span className="flex h-7 w-7 items-center justify-center bg-[#53A548]/15 text-[#438A3B]"><MessageSquareText size={14} /></span>
        <span><span className="block text-[9px] font-semibold text-[#171717]">Guest signals</span><span className="block text-[8px] text-[#171717]/45">Feedback input</span></span>
      </div>
      <div className="absolute right-[1%] top-[12%] flex items-center gap-2 border border-[#53A548]/30 bg-white/95 px-3 py-2 shadow-[0_8px_24px_rgba(23,23,23,0.08)] backdrop-blur">
        <Sparkles size={14} className="text-[#53A548]" />
        <span className="text-[9px] font-semibold text-[#171717]">Patterns detected</span>
      </div>
      <div className="absolute bottom-[7%] left-[10%] flex items-center gap-2 border border-[#DEDEE3] bg-white/95 px-3 py-2 shadow-[0_8px_24px_rgba(23,23,23,0.08)] backdrop-blur">
        <Activity size={14} className="text-[#53A548]" />
        <span className="text-[9px] font-semibold text-[#171717]">Sentiment & themes</span>
      </div>
      <div className="absolute bottom-[8%] right-[3%] flex items-center gap-2 border border-[#DEDEE3] bg-white/95 px-3 py-2 shadow-[0_8px_24px_rgba(23,23,23,0.08)] backdrop-blur">
        <Lightbulb size={14} className="text-[#EC6608]" />
        <span className="text-[9px] font-semibold text-[#171717]">Actionable insights</span>
      </div>
      <div className="absolute left-1/2 top-[36%] flex h-[78px] w-[78px] -translate-x-1/2 items-center justify-center rounded-full border border-[#53A548]/45 bg-white text-[#438A3B] shadow-[0_0_36px_rgba(83,165,72,0.16)] sm:top-[34%] sm:h-[90px] sm:w-[90px]">
        <div className="absolute inset-1.5 rounded-full border border-dashed border-[#53A548]/30 motion-safe:animate-[spin_22s_linear_infinite]" />
        <BrainCircuit size={34} strokeWidth={1.35} />
        <span className="absolute -right-0.5 top-2 h-2.5 w-2.5 rounded-full bg-[#9BE18C] shadow-[0_0_12px_#9BE18C]" />
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[8px] font-semibold uppercase tracking-[0.24em] text-[#438A3B]/70">SpiceRoute intelligence layer</div>
    </div>
  );
}

export function AIInsightsShowcase() {
  return (
    <section className="relative overflow-hidden border-b border-[#DEDEE3] bg-[#F1F1F2] py-16 text-[#171717] sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(83,165,72,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(83,165,72,.12)_1px,transparent_1px)] [background-size:54px_54px]" />
      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 border border-[#6CA962]/30 bg-[#53A548]/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#438A3B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#83D575] shadow-[0_0_9px_#83D575]" />
              AI-powered restaurant intelligence
            </div>
            <h2 className="max-w-lg text-3xl font-semibold leading-[1.1] tracking-[-0.045em] text-[#171717] sm:text-4xl lg:text-[2.9rem]">
              Every guest signal connects to a <span className="text-[#82CC75]">bigger picture.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#404040] sm:text-base">
              SpiceRoute uses AI to help restaurant teams understand the story behind guest feedback—from individual comments to recurring themes and practical improvements.
            </p>
            <div className="mt-8 space-y-5">
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#DEDEE3] bg-[#53A548]/[0.06] text-[#438A3B]"><MessageSquareText size={16} /></span>
                <div><h3 className="text-sm font-semibold text-[#171717]">Listen across languages</h3><p className="mt-1 text-sm leading-6 text-[#666666]">Bring together guest comments in English, Bengali and Banglish.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#DEDEE3] bg-[#53A548]/[0.06] text-[#438A3B]"><BrainCircuit size={16} /></span>
                <div><h3 className="text-sm font-semibold text-[#171717]">Connect the signals</h3><p className="mt-1 text-sm leading-6 text-[#666666]">Organize sentiment, praise, complaints and recurring feedback themes.</p></div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#DEDEE3] bg-[#53A548]/[0.06] text-[#438A3B]"><Lightbulb size={16} /></span>
                <div><h3 className="text-sm font-semibold text-[#171717]">Turn insight into action</h3><p className="mt-1 text-sm leading-6 text-[#666666]">Give your team useful findings to review and act on.</p></div>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#438A3B]">A connected view of guest experience</span>
              <span className="text-[9px] text-[#666666]">Illustrative visualization · Not live data</span>
            </div>
            <div className="overflow-hidden border border-[#DEDEE3] bg-white shadow-[0_16px_48px_rgba(23,23,23,0.08)]">
              <NeuralNetwork />
              <div className="grid grid-cols-2 border-t border-[#DEDEE3] sm:grid-cols-4">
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
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={12} className="text-[#8FC984]" /> Feedback is processed through the platform&apos;s AI workflow</span>
              <span className="inline-flex items-center gap-1 text-[#438A3B]">Signal → Pattern → Insight <ArrowUpRight size={11} /></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
