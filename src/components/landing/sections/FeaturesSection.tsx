
import Link from 'next/link';
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  GitBranch,
  Languages,
  LayoutDashboard,
  MessageSquare,
  QrCode,
  Sparkles,
  Star,
} from 'lucide-react';

const sampleFeedback = [
  {
    comment: 'The food was excellent. Loved the service!',
    rating: 5,
    color: '#B88A65',
  },
  {
    comment: 'Great atmosphere, but waiting time was long.',
    rating: 3,
    color: '#718CA8',
  },
];

function QrPattern() {
  return (
    <svg
      viewBox="0 0 116 116"
      className="h-full w-full"
      role="img"
      aria-label="Illustrative QR code"
    >
      <rect width="116" height="116" rx="5" fill="white" />
      <g fill="#171717">
        <path d="M7 7h32v32H7zM13 13v20h20V13z" fillRule="evenodd" />
        <path d="M77 7h32v32H77zM83 13v20h20V13z" fillRule="evenodd" />
        <path d="M7 77h32v32H7zM13 83v20h20V83z" fillRule="evenodd" />
        <path d="M19 19h8v8h-8zM89 19h8v8h-8zM19 89h8v8h-8z" />
        <path d="M48 7h8v8h-8zM59 7h8v8h-8zM48 19h8v8h-8zM59 31h8v8h-8zM42 42h8v8h-8zM54 42h8v8h-8zM66 42h8v8h-8zM78 48h8v8h-8zM90 48h8v8h-8zM102 48h7v8h-7zM7 48h8v8H7zM19 48h8v8h-8zM31 48h8v8h-8zM42 59h8v8h-8zM54 59h8v8h-8zM72 59h8v8h-8zM90 59h8v8h-8zM102 59h7v8h-7zM48 72h8v8h-8zM60 72h8v8h-8zM72 72h8v8h-8zM84 72h8v8h-8zM42 84h8v8h-8zM54 84h8v8h-8zM66 84h8v8h-8zM78 90h8v8h-8zM90 84h8v8h-8zM102 84h7v8h-7zM48 102h8v7h-8zM60 96h8v8h-8zM72 102h8v7h-8zM90 102h8v7h-8zM102 96h7v8h-7z" />
      </g>
    </svg>
  );
}

function FeatureCard({
  number,
  icon: Icon,
  label,
  title,
  description,
  children,
  className = '',
}: {
  number: string;
  icon: React.ElementType;
  label: string;
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:border-rose-500/40 sm:p-6 ${className}`}
      style={{
        background: 'var(--ds-surface)',
        borderColor: 'var(--ds-border)',
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ color: 'var(--ds-accent-text)' }}
        >
          {number} / {label}
        </span>

        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl"
          style={{
            background: 'var(--ds-accent-muted)',
            color: 'var(--ds-accent-text)',
          }}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      <h3
        className="mt-5 text-xl font-bold tracking-tight"
        style={{ color: 'var(--ds-text)' }}
      >
        {title}
      </h3>

      <p
        className="mt-2 min-h-[60px] text-xs leading-6 sm:text-sm"
        style={{ color: 'var(--ds-text-2)' }}
      >
        {description}
      </p>

      <div className="mt-5">{children}</div>
    </article>
  );
}

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative overflow-hidden py-20 sm:py-24"
      style={{ background: 'var(--ds-bg)' }}
    >
      {/* Ambient background */}
      <div
        className="pointer-events-none absolute -left-64 top-20 h-[450px] w-[450px] rounded-full blur-[130px]"
        style={{ background: 'rgba(122, 14, 34, 0.13)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-64 bottom-0 h-[400px] w-[400px] rounded-full blur-[130px]"
        style={{ background: 'rgba(122, 14, 34, 0.09)' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-11 flex flex-col justify-between gap-5 sm:mb-14 lg:flex-row lg:items-end">
          <div>
            <div
              className="mb-4 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em]"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              <span className="h-px w-8" style={{ background: 'var(--ds-accent)' }} />
              The SpiceRoute experience
            </div>

            <h2
              className="max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl"
              style={{ color: 'var(--ds-text)' }}
            >
              Every guest has a story.
              <span
                className="block"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                Make it count.
              </span>
            </h2>
          </div>

          <div className="max-w-md">
            <p
              className="text-sm leading-7"
              style={{ color: 'var(--ds-text-2)' }}
            >
              Collect feedback, understand guest experiences and bring your
              restaurant operations together in one connected workspace.
            </p>

            <a
              href="#demo"
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold transition-all hover:gap-3"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              See how it works
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {/* QR feedback */}
          <FeatureCard
            number="01"
            label="Collect"
            icon={QrCode}
            title="Feedback starts at the table."
            description="A quick QR scan gives guests a simple way to rate their visit and leave a comment."
            className="lg:col-span-3"
          >
            <div className="flex min-h-[150px] items-center justify-center gap-5 overflow-hidden rounded-xl p-4"
              style={{ background: 'rgba(122, 14, 34, 0.12)' }}
            >
              <div className="w-[104px] shrink-0 rotate-[-5deg] rounded-xl bg-white p-2 shadow-xl transition-transform duration-300 group-hover:rotate-0">
                <QrPattern />
                <p className="mt-1 text-center text-[8px] font-bold tracking-wider text-gray-800">
                  SCAN & SHARE
                </p>
              </div>

              <div className="w-[118px] shrink-0 rotate-[4deg] rounded-[20px] border-[4px] border-[#393036] bg-[#0c0b0d] p-2 shadow-xl transition-transform duration-300 group-hover:rotate-0">
                <div className="mx-auto mb-3 h-2 w-9 rounded-full bg-[#393036]" />
                <div className="rounded-xl bg-[#f8f5f3] px-2 py-4 text-center">
                  <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-[#7A0E22] text-white">
                    <Star className="h-3.5 w-3.5 fill-current" />
                  </div>
                  <p className="mt-2 text-[9px] font-bold text-gray-900">
                    How was your visit?
                  </p>
                  <div className="mt-2 flex justify-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="h-3 w-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="mt-3 rounded-md bg-[#7A0E22] py-1.5 text-[8px] font-bold text-white">
                    Submit feedback
                  </div>
                </div>
              </div>

              <div className="hidden flex-1 flex-col gap-2 xl:flex">
                {['No app download', 'Quick star ratings', 'Written comments'].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-[10px] text-white/70">
                    <Check className="h-3 w-3 shrink-0 text-rose-300" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </FeatureCard>

          {/* Dashboard */}
          <FeatureCard
            number="02"
            label="Understand"
            icon={BarChart3}
            title="Your feedback. One clear view."
            description="Review ratings and guest comments from a centralized dashboard."
            className="lg:col-span-3"
          >
            <div
              className="overflow-hidden rounded-xl border p-3"
              style={{
                background: 'var(--ds-bg)',
                borderColor: 'var(--ds-border)',
              }}
            >
              <div className="mb-2 flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--ds-border)' }}>
                <div>
                  <p className="text-[10px] font-semibold" style={{ color: 'var(--ds-text)' }}>
                    Recent feedback
                  </p>
                  <p className="text-[8px]" style={{ color: 'var(--ds-text-2)' }}>
                    Illustrative preview
                  </p>
                </div>
                <MessageSquare className="h-4 w-4" style={{ color: 'var(--ds-accent-text)' }} />
              </div>

              {sampleFeedback.map((feedback, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 border-b py-2 last:border-0"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  <div
                    className="h-7 w-7 shrink-0 rounded-full"
                    style={{ background: feedback.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9px]" style={{ color: 'var(--ds-text-2)' }}>
                      {feedback.comment}
                    </p>
                    <div className="mt-1 flex gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className="h-2 w-2"
                          style={{
                            color: i < feedback.rating ? '#E7AE55' : 'var(--ds-border)',
                            fill: i < feedback.rating ? '#E7AE55' : 'none',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </FeatureCard>

          {/* Branch management */}
          <FeatureCard
            number="03"
            label="Manage"
            icon={GitBranch}
            title="Every branch, connected."
            description="Keep branches organized with owner and manager access."
            className="lg:col-span-2"
          >
            <div className="space-y-2 rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.025)' }}>
              {[
                { label: 'Restaurant owner', icon: GitBranch },
                { label: 'Branch manager', icon: MessageSquare },
                { label: 'Branch workspace', icon: LayoutDashboard },
              ].map((item, index) => {
                const ItemIcon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] p-2"
                    style={{ marginLeft: `${index * 8}px` }}
                  >
                    <ItemIcon className="h-3.5 w-3.5 text-amber-200/80" />
                    <span className="text-[10px] text-white/75">{item.label}</span>
                    <ChevronRight className="ml-auto h-3 w-3 text-white/30" />
                  </div>
                );
              })}
            </div>
          </FeatureCard>

          {/* Languages */}
          <FeatureCard
            number="04"
            label="Welcome everyone"
            icon={Languages}
            title="Speak your guests' language."
            description="Let guests share their experience in English or Bengali."
            className="lg:col-span-2"
          >
            <div className="flex min-h-[105px] items-center justify-center gap-3 rounded-xl p-3"
              style={{ background: 'var(--ds-bg)' }}
            >
              <div className="flex-1 rounded-xl border p-3 text-center" style={{ borderColor: 'var(--ds-border)' }}>
                <span className="text-2xl font-bold" style={{ color: 'var(--ds-accent-text)' }}>আ</span>
                <p className="mt-1 text-[10px] font-semibold" style={{ color: 'var(--ds-text)' }}>বাংলা</p>
              </div>
              <div className="flex-1 rounded-xl border p-3 text-center" style={{ borderColor: 'var(--ds-border)' }}>
                <span className="text-2xl font-bold" style={{ color: 'var(--ds-accent-text)' }}>A</span>
                <p className="mt-1 text-[10px] font-semibold" style={{ color: 'var(--ds-text)' }}>English</p>
              </div>
            </div>
          </FeatureCard>

          {/* AI summaries */}
          <FeatureCard
            number="05"
            label="Discover patterns"
            icon={Sparkles}
            title="Less reading. More understanding."
            description="When AI summaries are enabled, identify recurring themes in guest feedback."
            className="lg:col-span-2"
          >
            <div className="rounded-xl border border-fuchsia-300/10 bg-fuchsia-300/[0.04] p-3">
              <div className="flex items-center gap-2 text-fuchsia-200/80">
                <Sparkles className="h-3.5 w-3.5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">
                  Example insight
                </span>
              </div>
              <p className="mt-2 text-[10px] leading-5 text-white/70">
                “Guests frequently mention friendly service. Waiting time appears in some negative comments.”
              </p>
              <p className="mt-2 text-[8px] text-white/35">
                Illustrative example — not live restaurant data.
              </p>
            </div>
          </FeatureCard>
        </div>

        {/* Closing CTA */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t pt-7 sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--ds-border)' }}
        >
          <div>
            <h3 className="text-lg font-bold sm:text-xl" style={{ color: 'var(--ds-text)' }}>
              Better listening. Better experiences.
            </h3>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--ds-text-2)' }}>
              Give every guest a voice and every branch a clearer picture.
            </p>
          </div>

          <Link
            href="/register?plan=GROWTH&action=TRIAL"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2"
            style={{
              background: 'var(--ds-accent)',
              '--tw-ring-color': 'var(--ds-accent-text)',
            } as React.CSSProperties}
          >
            Explore SpiceRoute
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
