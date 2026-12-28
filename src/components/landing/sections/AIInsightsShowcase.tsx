import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Lightbulb,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

const feedback = [
  {
    quote: 'The food was delicious and beautifully presented.',
    source: 'Table 08',
    tone: 'positive',
  },
  {
    quote: 'We waited a little too long for our order.',
    source: 'Table 12',
    tone: 'attention',
  },
  {
    quote: 'The staff were welcoming. We will visit again!',
    source: 'Table 03',
    tone: 'positive',
  },
];

const themes = [
  { label: 'Food quality', count: '18 mentions', width: '82%', tone: 'positive' },
  { label: 'Waiting time', count: '9 mentions', width: '48%', tone: 'attention' },
  { label: 'Friendly service', count: '7 mentions', width: '36%', tone: 'positive' },
];

const actions = [
  'Review kitchen preparation during peak hours.',
  'Keep the dishes guests consistently praise.',
];

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#555555]">
      {children}
    </p>
  );
}

function NetworkDiagram() {
  return (
    <div className="relative flex min-h-[250px] items-center justify-center overflow-hidden border-y border-[#D4D8D0] bg-[#F6F8F4] px-3 py-7 sm:min-h-[310px] sm:px-6">
      <div className="pointer-events-none absolute inset-0 opacity-50" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(83,165,72,0.13),transparent_58%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(83,165,72,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(83,165,72,0.045)_1px,transparent_1px)] bg-[size:24px_24px]" />
      </div>

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 620 280"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="#9EBB98" strokeWidth="1.2" opacity=".72">
          <path d="M90 72 L245 48 L365 82 L525 54" />
          <path d="M90 72 L245 135 L365 82 L525 54" />
          <path d="M90 205 L245 135 L365 198 L525 218" />
          <path d="M90 205 L245 228 L365 198 L525 218" />
          <path d="M245 48 L245 135 L245 228" />
          <path d="M365 82 L365 198" />
          <path d="M90 72 L245 228" opacity=".35" />
          <path d="M90 205 L245 48" opacity=".35" />
          <path d="M365 82 L525 218" opacity=".35" />
          <path d="M365 198 L525 54" opacity=".35" />
        </g>
        <g fill="#53A548">
          <circle cx="90" cy="72" r="4" className="motion-safe:animate-pulse" />
          <circle cx="90" cy="205" r="4" className="motion-safe:animate-pulse" />
          <circle cx="245" cy="48" r="4" className="motion-safe:animate-pulse" />
          <circle cx="245" cy="135" r="5" className="motion-safe:animate-ping" opacity=".55" />
          <circle cx="245" cy="228" r="4" className="motion-safe:animate-pulse" />
          <circle cx="365" cy="82" r="4" className="motion-safe:animate-pulse" />
          <circle cx="365" cy="198" r="4" className="motion-safe:animate-pulse" />
          <circle cx="525" cy="54" r="4" className="motion-safe:animate-pulse" />
          <circle cx="525" cy="218" r="4" className="motion-safe:animate-pulse" />
        </g>
        <circle cx="310" cy="140" r="60" fill="#53A548" opacity=".06" />
        <circle cx="310" cy="140" r="43" stroke="#53A548" strokeDasharray="3 6" opacity=".5" />
      </svg>

      <div className="relative z-10 grid w-full max-w-[610px] grid-cols-[1fr_76px_1fr] items-center gap-2 sm:grid-cols-[1fr_112px_1fr] sm:gap-4">
        <div className="space-y-3">
          <div className="mb-2 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#667461] sm:text-[10px]">
            <MessageSquareText size={12} /> Feedback signals
          </div>
          {feedback.slice(0, 2).map((item, index) => (
            <div
              key={item.source}
              className={`rounded-sm border border-[#D5DDD1] bg-white/95 p-2.5 shadow-[0_3px_12px_rgba(35,55,30,0.045)] sm:p-3 ${index === 1 ? 'motion-safe:animate-[pulse_4s_ease-in-out_infinite]' : ''}`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-1">
                <span className="text-[8px] font-semibold uppercase tracking-[0.08em] text-[#777777] sm:text-[9px]">{item.source}</span>
                <span className={`h-1.5 w-1.5 rounded-full ${item.tone === 'positive' ? 'bg-[#53A548]' : 'bg-[#B68B45]'}`} />
              </div>
              <p className="text-[9px] leading-[1.55] text-[#333333] sm:text-[10px]">{item.quote}</p>
            </div>
          ))}
          <p className="hidden text-[9px] text-[#777777] sm:block">English · বাংলা · Banglish</p>
        </div>

        <div className="relative flex flex-col items-center">
          <div className="absolute h-20 w-20 rounded-full border border-dashed border-[#8EB184] motion-safe:animate-[spin_24s_linear_infinite] sm:h-28 sm:w-28" />
          <div className="relative flex h-[58px] w-[58px] items-center justify-center rounded-full border border-[#9FC198] bg-white text-[#438A3B] shadow-[0_5px_22px_rgba(67,138,59,0.12)] sm:h-[76px] sm:w-[76px]">
            <BrainCircuit size={29} strokeWidth={1.5} />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#F6F8F4] bg-[#53A548] motion-safe:animate-pulse" />
          </div>
          <span className="mt-3 text-center text-[8px] font-semibold uppercase tracking-[0.12em] text-[#438A3B] sm:text-[9px]">AI analysis</span>
          <span className="mt-1 text-center text-[8px] text-[#777777]">Patterns · Sentiment</span>
        </div>

        <div className="space-y-3">
          <div className="mb-2 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#667461] sm:text-[10px]">
            <Activity size={12} /> Key themes
          </div>
          {themes.slice(0, 2).map((theme) => (
            <div key={theme.label} className="rounded-sm border border-[#D5DDD1] bg-white/95 p-2.5 shadow-[0_3px_12px_rgba(35,55,30,0.045)] sm:p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[9px] font-semibold text-[#252A23] sm:text-[10px]">{theme.label}</span>
                <span className="text-[8px] text-[#777777] sm:text-[9px]">{theme.count}</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden bg-[#E9ECE6]">
                <div className={`h-full rounded-full ${theme.tone === 'positive' ? 'bg-[#53A548]' : 'bg-[#B68B45]'}`} style={{ width: theme.width }} />
              </div>
            </div>
          ))}
          <p className="hidden text-[9px] text-[#777777] sm:block">Repeated topics are grouped</p>
        </div>
      </div>
    </div>
  );
}

export function AIInsightsShowcase() {
  return (
    <section className="relative overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid items-start gap-9 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
          <div className="max-w-xl">
            <SectionEyebrow>From guest voice to better decisions</SectionEyebrow>
            <h2 className="max-w-lg text-3xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#111111] sm:text-4xl lg:text-[2.8rem]">
              Every comment has a signal.
              <span className="text-[#53A548]"> SpiceRoute helps you find it.</span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#444444] sm:text-base">
              Bring guest feedback together, understand recurring themes and turn what customers say into practical ways to improve the restaurant.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#C9CEC5] bg-white text-[#438A3B]">
                  <MessageSquareText size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#171A16]">Collect feedback in one place</h3>
                  <p className="mt-1 text-sm leading-6 text-[#62665F]">Bring table feedback from your restaurant and branches into a single view.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#C9CEC5] bg-white text-[#438A3B]">
                  <BrainCircuit size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#171A16]">Understand sentiment and recurring themes</h3>
                  <p className="mt-1 text-sm leading-6 text-[#62665F]">AI summaries help surface praise, complaints and patterns across meaningful comments.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#C9CEC5] bg-white text-[#438A3B]">
                  <Lightbulb size={17} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#171A16]">Decide what to improve next</h3>
                  <p className="mt-1 text-sm leading-6 text-[#62665F]">Turn recurring feedback into clear suggestions your team can review and act on.</p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-2 border-l-2 border-[#53A548] pl-3 text-[11px] leading-5 text-[#62665F]">
              <ShieldCheck size={15} className="shrink-0 text-[#438A3B]" />
              Feedback analysis is processed securely with privacy safeguards.
            </div>
          </div>

          <div className="min-w-0 border border-[#C9CEC5] bg-white shadow-[0_12px_36px_rgba(25,35,20,0.045)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9DDD5] px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center border border-[#D5DDD1] bg-[#F4F7F1] text-[#438A3B]">
                  <Sparkles size={17} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#171A16]">Feedback intelligence</p>
                  <p className="mt-0.5 text-[11px] text-[#73776F]">How SpiceRoute turns feedback into insight</p>
                </div>
              </div>
              <span className="border border-[#D5DDD1] bg-[#F7F9F5] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#54734D]">Illustrative preview</span>
            </div>

            <NetworkDiagram />

            <div className="grid gap-4 p-4 sm:grid-cols-[1fr_0.9fr] sm:p-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#646A60]">What the analysis finds</p>
                  <span className="text-[9px] text-[#858980]">Example themes</span>
                </div>
                <div className="space-y-3">
                  {themes.map((theme) => (
                    <div key={theme.label}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-[10px]">
                        <span className="font-medium text-[#292E27]">{theme.label}</span>
                        <span className="text-[#777D73]">{theme.count}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden bg-[#ECEFE9]">
                        <div className={`h-full ${theme.tone === 'positive' ? 'bg-[#53A548]' : 'bg-[#B68B45]'}`} style={{ width: theme.width }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#D9DDD5] bg-[#F8FAF6] p-3.5">
                <div className="flex items-center gap-2">
                  <Lightbulb size={15} className="text-[#438A3B]" />
                  <p className="text-[11px] font-semibold text-[#252A23]">Suggested next steps</p>
                </div>
                <ul className="mt-3 space-y-3">
                  {actions.map((action) => (
                    <li key={action} className="flex items-start gap-2 text-[10px] leading-[1.6] text-[#4E554A]">
                      <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#53A548]" />
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D9DDD5] px-4 py-3 text-[9px] text-[#777D73] sm:px-5">
              <span className="inline-flex items-center gap-1.5"><TrendingUp size={12} className="text-[#53A548]" /> Feedback becomes actionable insight</span>
              <span>Illustrative content · Not live restaurant data</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-y border-[#D5D8D1] py-4 text-[10px] font-medium text-[#62665F] sm:text-[11px]">
          <span className="inline-flex items-center gap-2"><MessageSquareText size={14} className="text-[#53A548]" /> Collect</span>
          <ArrowRight size={13} className="hidden text-[#9BA296] sm:block" />
          <span className="inline-flex items-center gap-2"><BrainCircuit size={14} className="text-[#53A548]" /> Understand</span>
          <ArrowRight size={13} className="hidden text-[#9BA296] sm:block" />
          <span className="inline-flex items-center gap-2"><Activity size={14} className="text-[#53A548]" /> Find patterns</span>
          <ArrowRight size={13} className="hidden text-[#9BA296] sm:block" />
          <span className="inline-flex items-center gap-2"><Lightbulb size={14} className="text-[#53A548]" /> Improve</span>
        </div>
      </div>
    </section>
  );
}
