import type { ReactNode } from 'react';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Lightbulb,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Workflow,
} from 'lucide-react';

const sampleFeedback = [
  {
    language: 'EN',
    quote: 'The food was excellent, but our order took longer than expected.',
    sentiment: 'Mixed',
  },
  {
    language: 'বাংলা',
    quote: 'খাবার ভালো ছিল, সার্ভিসও বেশ আন্তরিক।',
    sentiment: 'Positive',
  },
];

const insightGroups = [
  {
    label: 'Praises',
    description: 'What guests appreciate',
    example: 'Food quality and welcoming service',
    icon: ThumbsUp,
    tone: 'positive',
  },
  {
    label: 'Complaints',
    description: 'Where the experience falls short',
    example: 'Longer-than-expected waiting time',
    icon: ThumbsDown,
    tone: 'attention',
  },
  {
    label: 'Recurring issues',
    description: 'Topics appearing across feedback',
    example: 'Order waiting time',
    icon: Activity,
    tone: 'neutral',
  },
  {
    label: 'Suggestions',
    description: 'Practical improvements to review',
    example: 'Review preparation flow during busy periods',
    icon: Lightbulb,
    tone: 'suggestion',
  },
] as const;

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#62665F]">
      {children}
    </p>
  );
}

function FeedbackSignals() {
  return (
    <div className="relative min-w-0">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#252A23]">
          <MessageSquareText size={14} className="text-[#438A3B]" />
          Guest feedback
        </div>
        <span className="text-[9px] uppercase tracking-[0.1em] text-[#858980]">
          Sample input
        </span>
      </div>

      <div className="space-y-2.5">
        {sampleFeedback.map((item, index) => (
          <article
            key={item.language}
            className="relative border border-[#D9DDD5] bg-white p-3 shadow-[0_3px_12px_rgba(25,35,20,0.035)]"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#73776F]">
                {item.language}
              </span>
              <span
                className={`border px-2 py-0.5 text-[9px] font-medium ${
                  item.sentiment === 'Positive'
                    ? 'border-[#D5E4D1] bg-[#F3F8F1] text-[#438A3B]'
                    : 'border-[#E6DDC8] bg-[#FBF8F0] text-[#8A6B2E]'
                }`}
              >
                {item.sentiment}
              </span>
            </div>
            <p className="text-[11px] leading-[1.65] text-[#33382F]">
              {item.quote}
            </p>
            {index === 0 && (
              <span className="absolute -right-1.5 top-1/2 hidden h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-white bg-[#53A548] sm:block" />
            )}
          </article>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {['English', 'বাংলা', 'Banglish'].map((language) => (
          <span
            key={language}
            className="border border-[#D9DDD5] bg-[#F8FAF6] px-2 py-1 text-[9px] text-[#62665F]"
          >
            {language}
          </span>
        ))}
      </div>
    </div>
  );
}

function AnalysisBridge() {
  return (
    <div className="relative flex min-h-[160px] flex-col items-center justify-center py-4 sm:min-h-0 sm:py-0">
      <div
        aria-hidden="true"
        className="absolute inset-x-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#9DBB96] to-transparent sm:block"
      />
      <div className="absolute inset-x-0 top-1/2 hidden h-px bg-gradient-to-r from-transparent via-[#9DBB96] to-transparent sm:block" />
      <div className="relative flex h-[66px] w-[66px] items-center justify-center rounded-full border border-[#A8C6A0] bg-white text-[#438A3B] shadow-[0_8px_24px_rgba(67,138,59,0.10)]">
        <div className="absolute inset-1 rounded-full border border-dashed border-[#B7CFB0] motion-safe:animate-[spin_28s_linear_infinite]" />
        <BrainCircuit size={27} strokeWidth={1.5} />
        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#53A548] motion-safe:animate-pulse" />
      </div>
      <span className="mt-3 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#438A3B]">
        AI summary
      </span>
      <span className="mt-1 text-center text-[9px] text-[#73776F]">
        Sentiment · Themes · Suggestions
      </span>
      <div className="mt-3 flex items-center gap-1.5 text-[9px] text-[#858980] sm:hidden">
        <ArrowRight size={12} />
        Structured insights
      </div>
    </div>
  );
}

function InsightReport() {
  return (
    <div className="min-w-0 border border-[#D1D8CD] bg-white shadow-[0_8px_28px_rgba(25,35,20,0.045)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E1E5DE] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center border border-[#D5E1D1] bg-[#F3F8F1] text-[#438A3B]">
            <Sparkles size={15} />
          </div>
          <div>
            <h3 className="text-[12px] font-semibold text-[#20251E]">
              Feedback summary
            </h3>
            <p className="mt-0.5 text-[9px] text-[#73776F]">
              Structured report preview
            </p>
          </div>
        </div>
        <span className="border border-[#D5DDD1] bg-[#F7F9F5] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#54734D]">
          Example output
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#73776F]">
            Overall sentiment
          </p>
          <span className="inline-flex items-center gap-1.5 border border-[#E6DDC8] bg-[#FBF8F0] px-2.5 py-1 text-[10px] font-semibold text-[#8A6B2E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B68B45]" />
            Mixed · sample
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {insightGroups.map((group) => {
            const Icon = group.icon;
            const iconTone =
              group.tone === 'positive'
                ? 'text-[#438A3B] bg-[#F1F7EF] border-[#D5E4D1]'
                : group.tone === 'attention'
                  ? 'text-[#9A742F] bg-[#FBF7ED] border-[#E9DFC8]'
                  : group.tone === 'suggestion'
                    ? 'text-[#5574A0] bg-[#F2F5FA] border-[#DCE3EF]'
                    : 'text-[#62665F] bg-[#F5F6F3] border-[#E1E5DE]';

            return (
              <article
                key={group.label}
                className="min-w-0 border border-[#E1E5DE] bg-[#FCFDFC] p-3"
              >
                <div className="flex items-center gap-2">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center border ${iconTone}`}>
                    <Icon size={14} />
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-[10px] font-semibold text-[#252A23]">
                      {group.label}
                    </h4>
                    <p className="text-[9px] text-[#858980]">
                      {group.description}
                    </p>
                  </div>
                </div>
                <p className="mt-2.5 text-[10px] leading-[1.6] text-[#4E554A]">
                  {group.example}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-[#E1E5DE] bg-[#F8FAF6] px-4 py-2.5 text-[9px] leading-5 text-[#62665F] sm:px-5">
        <ShieldCheck size={13} className="shrink-0 text-[#438A3B]" />
        Suggestions are presented for the restaurant team to review.
      </div>
    </div>
  );
}

export function AIInsightsShowcase() {
  return (
    <section className="relative overflow-hidden border-b border-[#D5D8D1] bg-[#F2F2F2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid items-start gap-9 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <div className="max-w-xl">
            <Eyebrow>Listen closely. Understand clearly.</Eyebrow>
            <h2 className="max-w-lg text-3xl font-semibold leading-[1.1] tracking-[-0.045em] text-[#111111] sm:text-4xl lg:text-[2.85rem]">
              Feedback is more than a rating.
              <span className="text-[#53A548]"> Find the story behind it.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#4B5048] sm:text-base">
              SpiceRoute brings guest comments together and turns them into a
              structured view of what guests appreciate, what needs attention
              and what your team can improve.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#D5DDD1] bg-white text-[#438A3B]">
                  <MessageSquareText size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#20251E]">
                    Hear every guest
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#62665F]">
                    Collect feedback through table QR pages in English, Bengali
                    and Banglish.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#D5DDD1] bg-white text-[#438A3B]">
                  <BrainCircuit size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#20251E]">
                    Understand the patterns
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#62665F]">
                    AI summaries organize sentiment, praise, complaints and
                    recurring issues within a selected reporting period.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#D5DDD1] bg-white text-[#438A3B]">
                  <Lightbulb size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#20251E]">
                    Choose what to improve
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#62665F]">
                    Review suggested improvements alongside the feedback
                    examples that explain why they matter.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#62665F]">
                <Workflow size={14} className="text-[#438A3B]" />
                From guest voice to useful insight
              </div>
              <span className="text-[9px] text-[#858980]">
                Illustrative product preview · Not live data
              </span>
            </div>

            <div className="grid items-stretch gap-3 border border-[#D5DDD1] bg-[#F8FAF6] p-3 sm:grid-cols-[0.78fr_76px_1.22fr] sm:gap-3 sm:p-4">
              <FeedbackSignals />
              <AnalysisBridge />
              <InsightReport />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: 'Collect', detail: 'QR feedback', icon: MessageSquareText },
                { label: 'Analyze', detail: 'AI summary', icon: BrainCircuit },
                { label: 'Understand', detail: 'Key findings', icon: Activity },
                { label: 'Improve', detail: 'Team decisions', icon: CheckCircle2 },
              ].map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.label}
                    className="flex min-w-0 items-center gap-2 border border-[#D9DDD5] bg-white px-2.5 py-2.5"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#F2F7F0] text-[#438A3B]">
                      <Icon size={13} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-[#252A23]">
                        {step.label}
                      </p>
                      <p className="truncate text-[9px] text-[#858980]">
                        {step.detail}
                      </p>
                    </div>
                    {index < 3 && (
                      <ArrowRight
                        size={11}
                        className="ml-auto hidden shrink-0 text-[#A0A69B] xl:block"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
