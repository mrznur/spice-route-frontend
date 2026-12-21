
import {
  BrainCircuit,
  CheckCircle2,
  Lightbulb,
  MessageSquareText,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';

const insights = [
  {
    icon: TrendingUp,
    label: 'Positive feedback',
    title: 'Guests appreciate the food quality',
    detail:
      'Customers frequently mention taste, freshness, and presentation.',
    mentions: '18 mentions',
    tone: 'positive',
  },
  {
    icon: AlertCircle,
    label: 'Recurring complaint',
    title: 'Long waiting times during busy hours',
    detail:
      'Several comments mention delays between ordering and serving.',
    mentions: '9 mentions',
    tone: 'negative',
  },
];

const suggestions = [
  'Review kitchen preparation during peak hours.',
  'Monitor service speed at the busiest tables.',
  'Continue the food quality customers appreciate.',
];

export function AIInsightsShowcase() {
  return (
    <section className="relative overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-16 sm:py-20 lg:py-24">

      <div className="relative z-10 mx-auto grid max-w-[1360px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* Section introduction */}
        <div className="max-w-xl">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#555555]">
            Discover patterns
          </p>

          <h2 className="max-w-lg text-3xl font-semibold leading-[1.12] tracking-[-0.04em] text-[#111111] sm:text-4xl lg:text-[2.75rem]">
            Less reading. <span className='text-[#53A548]'>More understanding.</span>
          </h2>

          <p className="mt-5 max-w-lg text-sm leading-7 text-[#333333] sm:text-base">
            Use AI-powered feedback summaries to see recurring praise,
            complaints, and opportunities for improvement.
          </p>

          <div className="mt-8 space-y-6">
            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#AFAFAF] bg-white text-[#53A548]">
                <MessageSquareText className="h-[17px] w-[17px]" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  Find meaningful feedback patterns
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#555555]">
                  Bring repeated customer comments and concerns into focus.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#AFAFAF] bg-white text-[#53A548]">
                <BrainCircuit className="h-[17px] w-[17px]" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  Understand customer sentiment
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#555555]">
                  Review sentiment classifications alongside positive findings
                  and recurring complaints.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#AFAFAF] bg-white text-[#53A548]">
                <Lightbulb className="h-[17px] w-[17px]" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#111111]">
                  Identify opportunities to improve
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#555555]">
                  Use suggested improvements to decide what deserves attention.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-7 max-w-md text-[11px] leading-5 text-[#666666]">
            AI summaries are available when enabled and subject to your
            restaurant&apos;s plan and usage limits.
          </p>
        </div>

        {/* Product preview */}
        <div className="min-w-0 border border-[#AFAFAF] bg-white">
          {/* Preview heading */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#AFAFAF] px-4 py-4 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-[#AFAFAF] bg-[#F2F2F2] text-[#53A548]">
                <BrainCircuit className="h-[17px] w-[17px]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111111]">
                  AI feedback summary
                </p>
                <p className="mt-0.5 text-[11px] text-[#666666]">
                  Feedback overview · Last 7 days
                </p>
              </div>
            </div>

            <span className="border border-[#AFAFAF] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-[#555555]">
              Example preview
            </span>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            {/* Sentiment overview */}
            <div className="border border-[#AFAFAF] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#111111]">
                  Overall sentiment
                </p>
                <span className="text-[11px] font-medium text-[#53A548]">
                  Mostly positive
                </span>
              </div>

              <div
                className="mt-4 flex h-2 overflow-hidden bg-[#E6E6E6]"
                role="img"
                aria-label="Illustrative sentiment distribution: 68 percent positive, 22 percent neutral, 10 percent negative"
              >
                <div className="w-[68%] bg-[#53A548]" />
                <div className="w-[22%] bg-[#AFAFAF]" />
                <div className="w-[10%] bg-[#555555]" />
              </div>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-[#555555]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-[#53A548]" />
                  Positive
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-[#AFAFAF]" />
                  Neutral
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-[#555555]" />
                  Negative
                </span>
              </div>
            </div>

            {/* Feedback patterns */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#555555]">
                  Recurring patterns
                </p>
                <span className="text-[10px] text-[#777777]">
                  Theme · Mentions
                </span>
              </div>

              <div className="divide-y divide-[#AFAFAF] border-y border-[#AFAFAF]">
                {insights.map((item) => {
                  const Icon = item.icon;
                  const isPositive = item.tone === 'positive';

                  return (
                    <div
                      key={item.label}
                      className="flex gap-3 py-4"
                    >
                      <div
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center ${
                          isPositive
                            ? 'bg-[#F2F2F2] text-[#53A548]'
                            : 'bg-[#F2F2F2] text-[#555555]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#666666]">
                            {item.label}
                          </p>
                          <span className="text-[10px] tabular-nums text-[#555555]">
                            {item.mentions}
                          </span>
                        </div>

                        <h3 className="mt-1 text-sm font-semibold text-[#111111]">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-[#555555]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Suggested improvements */}
            <div className="border border-[#AFAFAF] p-4">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#53A548]" />
                <p className="text-xs font-semibold text-[#111111]">
                  Suggested next steps
                </p>
              </div>

              <ul className="mt-3 space-y-3">
                {suggestions.map((suggestion) => (
                  <li
                    key={suggestion}
                    className="flex items-start gap-2.5 text-xs leading-5 text-[#333333]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#53A548]" />
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-center text-[10px] text-[#777777]">
              Illustrative interface and feedback content.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
