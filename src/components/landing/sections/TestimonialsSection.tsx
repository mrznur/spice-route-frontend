
'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode, CSSProperties } from 'react';
import {
  Star,
  Quote,
  MessageSquare,
  TrendingUp,
  BarChart3,
  Languages,
  CheckCircle2,
} from 'lucide-react';
import { AvatarPlaceholder } from '@/components/ui/avatar-placeholder';

type Language = 'en' | 'bn';
type Panel = 'reviews' | 'feedback' | null;

const testimonials = [
  {
    name: 'Rashidul Islam',
    rating: 5,
    en: {
      role: 'Owner',
      restaurant: 'Spice Garden',
      text: "We went from 3.8 to 4.6 stars in 60 days. QR codes on tables are genius — guests actually leave feedback because it takes 15 seconds. Our managers now respond to every concern the same day.",
      metrics: [['Rating lift', '+0.8★'], ['Response time', '< 2 hrs'], ['Repeat visits', '+23%']],
    },
    bn: {
      role: 'মালিক',
      restaurant: 'Spice Garden',
      text: 'মাত্র ৬০ দিনে আমাদের রেটিং ৩.৮ থেকে ৪.৬ স্টারে পৌঁছেছে। টেবিলের কিউআর কোডটি দারুণ কাজ করছে — মাত্র ১৫ সেকেন্ড সময় লাগায় অতিথিরা সহজেই মতামত দিচ্ছেন। এখন আমাদের ম্যানেজাররা প্রতিটি অভিযোগের জবাব একই দিনে দেন।',
      metrics: [['রেটিং বৃদ্ধি', '+0.8★'], ['সাড়া দেওয়ার সময়', '< 2 hrs'], ['পুনরায় আগমন', '+23%']],
    },
  },
  {
    name: 'Farhana Akter',
    rating: 5,
    en: {
      role: 'Operations Head',
      restaurant: 'Coastal Bites (12 outlets)',
      text: "Managing feedback across 12 locations used to be a nightmare. Now I see every branch's pulse in one dashboard. AI summary tells me exactly which branch needs attention without reading hundreds of reviews.",
      metrics: [['Branches monitored', '12'], ['Weekly hours saved', '15+'], ['Negative trends caught', '47']],
    },
    bn: {
      role: 'অপারেশনস প্রধান',
      restaurant: 'Coastal Bites (১২টি আউটলেট)',
      text: '১২টি শাখার মতামত একসঙ্গে পরিচালনা করা আগে অত্যন্ত কঠিন ছিল। এখন একটি ড্যাশবোর্ডেই প্রতিটি শাখার অবস্থা দেখতে পাই। শত শত মতামত না পড়েই এআই সারাংশ জানিয়ে দেয় কোন শাখার দিকে মনোযোগ দেওয়া দরকার।',
      metrics: [['পর্যবেক্ষণকৃত শাখা', '12'], ['সাপ্তাহিক সময় সাশ্রয়', '15+'], ['শনাক্তকৃত নেতিবাচক প্রবণতা', '47']],
    },
  },
  {
    name: 'Mahmud Hasan',
    rating: 5,
    en: {
      role: 'General Manager',
      restaurant: 'The Mughal Kitchen',
      text: "Best investment this year. Growth plan paid for itself — we caught a kitchen issue on Day 3 that would've cost us thousands in lost regulars. The team actually uses the dashboard now.",
      metrics: [['Revenue protected', '$2,400'], ['Staff adoption', '94%'], ['Avg. rating', '4.7★']],
    },
    bn: {
      role: 'জেনারেল ম্যানেজার',
      restaurant: 'The Mughal Kitchen',
      text: 'এ বছরের সেরা বিনিয়োগ এটি। গ্রোথ প্ল্যানের খরচ নিজেই উঠে এসেছে — তৃতীয় দিনেই রান্নাঘরের একটি সমস্যা ধরা পড়েছে, যা আমাদের অনেক নিয়মিত অতিথি হারানোর কারণ হতে পারত। এখন আমাদের দল সত্যিই ড্যাশবোর্ডটি ব্যবহার করে।',
      metrics: [['সুরক্ষিত আয়', '$2,400'], ['কর্মীদের ব্যবহার', '94%'], ['গড় রেটিং', '4.7★']],
    },
  },
  {
    name: 'Tasnim Rahman',
    rating: 5,
    en: {
      role: 'Founder',
      restaurant: 'Fuchka Express (8 outlets)',
      text: 'Started with Starter, upgraded to Growth in 2 weeks. Trial showed us what we were missing. Now every table has QR, every shift has a report, every complaint gets a reply.',
      metrics: [['Outlets', '8'], ['Feedback/month', '3,200+'], ['Resolution rate', '98%']],
    },
    bn: {
      role: 'প্রতিষ্ঠাতা',
      restaurant: 'Fuchka Express (৮টি আউটলেট)',
      text: 'স্টার্টার দিয়ে শুরু করে মাত্র দুই সপ্তাহে গ্রোথ-এ আপগ্রেড করেছি। ট্রায়ালই দেখিয়ে দিয়েছিল আমরা কী মিস করছিলাম। এখন প্রতিটি টেবিলে কিউআর কোড, প্রতিটি শিফটের রিপোর্ট এবং প্রতিটি অভিযোগের জবাব দেওয়া হয়।',
      metrics: [['আউটলেট', '8'], ['মাসিক ফিডব্যাক', '3,200+'], ['সমাধানের হার', '98%']],
    },
  },
];

const feedbackItems = [
  {
    branch: 'Dhanmondi Branch',
    rating: 5,
    text: 'Great food and friendly service. Loved the experience!',
  },
  {
    branch: 'Gulshan Branch',
    rating: 2,
    text: 'The food was good, but the waiting time was longer than expected.',
  },
  {
    branch: 'Uttara Branch',
    rating: 4,
    text: 'Nice atmosphere and good overall experience.',
  },
];

const copy = {
  en: {
    eyebrow: 'THE SPICEROUTE EXPERIENCE',
    title: 'Better feedback.',
    accent: 'Better restaurants.',
    description: 'Real customer stories alongside a closer look at the feedback experience.',
    reviews: 'Customer experiences',
    reviewsSub: 'Stories from restaurant teams',
    feedback: 'Inside the dashboard',
    feedbackSub: 'A preview of guest feedback management',
    overview: 'Feedback overview',
    total: 'Total feedback',
    average: 'Average rating',
    distribution: 'Rating distribution',
    recent: 'Recent guest feedback',
    positive: 'Positive',
    attention: 'Needs attention',
    recorded: 'Recorded',
    language: 'Review language',
    sample: 'Illustrative dashboard preview',
  },
  bn: {
    eyebrow: 'SPICEROUTE অভিজ্ঞতা',
    title: 'উন্নত মতামত।',
    accent: 'উন্নত রেস্টুরেন্ট।',
    description: 'গ্রাহকদের অভিজ্ঞতার পাশাপাশি ফিডব্যাক ব্যবস্থাপনার একটি ঝলক।',
    reviews: 'গ্রাহকদের অভিজ্ঞতা',
    reviewsSub: 'রেস্টুরেন্ট টিমের অভিজ্ঞতা',
    feedback: 'ড্যাশবোর্ডের ভেতরে',
    feedbackSub: 'অতিথিদের মতামত ব্যবস্থাপনার প্রিভিউ',
    overview: 'ফিডব্যাক ওভারভিউ',
    total: 'মোট মতামত',
    average: 'গড় রেটিং',
    distribution: 'রেটিং বিশ্লেষণ',
    recent: 'সাম্প্রতিক মতামত',
    positive: 'ইতিবাচক',
    attention: 'মনোযোগ প্রয়োজন',
    recorded: 'সংরক্ষিত',
    language: 'মতামতের ভাষা',
    sample: 'ড্যাশবোর্ডের নমুনা প্রিভিউ',
  },
};

const cardStyle: CSSProperties = {
  '--mx': '50%',
  '--my': '0%',
  '--card-accent': 'var(--ds-accent)',
} as CSSProperties;

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-accent)]';

function StickyPanel({
  active,
  onEnter,
  onLeave,
  children,
}: {
  active: boolean;
  onEnter: () => void;
  onLeave: () => void;
  children: ReactNode;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  useEffect(() => {
    const element = scrollRef.current;

    if (!element || !active) {
      setCanScrollUp(false);
      setCanScrollDown(false);
      return;
    }

    const updateScrollEdges = () => {
      const { scrollTop, scrollHeight, clientHeight } = element;
      const maxScroll = scrollHeight - clientHeight;

      setCanScrollUp(scrollTop > 2);
      setCanScrollDown(maxScroll - scrollTop > 2);
    };

    updateScrollEdges();

    element.addEventListener('scroll', updateScrollEdges, { passive: true });

    const resizeObserver = new ResizeObserver(updateScrollEdges);
    resizeObserver.observe(element);

    return () => {
      element.removeEventListener('scroll', updateScrollEdges);
      resizeObserver.disconnect();
    };
  }, [active]);

  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocusCapture={onEnter}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onLeave();
        }
      }}
      className={`relative min-w-0 ${
        active ? 'lg:sticky lg:top-24 lg:z-10' : ''
      }`}
    >
      <div
        ref={scrollRef}
        className={`testimonial-panel-scroll min-w-0 ${
          active
            ? 'lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain'
            : ''
        }`}
      >
        {children}
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-10 transition-opacity duration-300 lg:block ${
          canScrollUp && active ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'linear-gradient(to bottom, var(--ds-surface), transparent)',
        }}
      />

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-12 transition-opacity duration-300 lg:block ${
          canScrollDown && active ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'linear-gradient(to top, var(--ds-surface), transparent)',
        }}
      />
    </div>
  );
}

export function TestimonialsSection() {
  const [language, setLanguage] = useState<Language>('en');
  const [activePanel, setActivePanel] = useState<Panel>(null);
  const t = copy[language];

  return (
    <section
      id="testimonials"
      lang={language}
      className={`relative overflow-x-clip py-20 lg:py-28 ${
        language === 'bn' ? 'font-bengali' : ''
      }`}
      style={{
        background: 'var(--ds-surface)',
        borderTop: '1px solid var(--ds-border)',
        borderBottom: '1px solid var(--ds-border)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p
              className="mb-3 text-xs font-semibold tracking-[0.2em]"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              {t.eyebrow}
            </p>

            <h2
              className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl"
              style={{ color: 'var(--ds-text)' }}
            >
              {t.title}{' '}
              <span style={{ color: 'var(--ds-accent-text)' }}>
                {t.accent}
              </span>
            </h2>

            <p
              className="mt-4 text-sm leading-7 sm:text-base"
              style={{ color: 'var(--ds-text-2)' }}
            >
              {t.description}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="hidden text-xs sm:inline"
              style={{ color: 'var(--ds-text-3)' }}
            >
              {t.language}
            </span>

            <div
              className="inline-flex rounded-lg p-1"
              style={{
                background: 'var(--ds-elevated)',
                border: '1px solid var(--ds-border)',
              }}
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${focusRing}`}
                style={{
                  background:
                    language === 'en' ? 'var(--ds-accent)' : 'transparent',
                  color: language === 'en' ? '#fff' : 'var(--ds-text-2)',
                }}
              >
                EN
              </button>

              <button
                type="button"
                onClick={() => setLanguage('bn')}
                aria-pressed={language === 'bn'}
                className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${focusRing}`}
                style={{
                  background:
                    language === 'bn' ? 'var(--ds-accent)' : 'transparent',
                  color: language === 'bn' ? '#fff' : 'var(--ds-text-2)',
                }}
              >
                বাংলা
              </button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-10">
          <StickyPanel
            active={activePanel === 'reviews'}
            onEnter={() => setActivePanel('reviews')}
            onLeave={() => setActivePanel(null)}
          >
            <PanelHeading
              icon={<Quote aria-hidden="true" />}
              title={t.reviews}
              subtitle={t.reviewsSub}
            />

            <div className="space-y-4">
              {testimonials.map((item) => (
                <article
                  key={item.name}
                  className="lp-card p-5 sm:p-6"
                  style={cardStyle}
                >
                  <div className="mb-4 flex items-center gap-3">
                    <AvatarPlaceholder
                      name={item.name}
                      size={44}
                      icon="user"
                    />

                    <div className="min-w-0 flex-1">
                      <p
                        className="text-sm font-bold"
                        style={{ color: 'var(--ds-text)' }}
                      >
                        {item.name}
                      </p>

                      <p
                        className="mt-0.5 text-xs"
                        style={{ color: 'var(--ds-text-2)' }}
                      >
                        {item[language].role}
                      </p>

                      <p
                        className="text-xs"
                        style={{ color: 'var(--ds-text-3)' }}
                      >
                        {item[language].restaurant}
                      </p>
                    </div>

                    <div
                      className="flex shrink-0 gap-0.5"
                      role="img"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {Array.from({ length: item.rating }, (_, i) => (
                        <Star
                          key={i}
                          aria-hidden="true"
                          className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400"
                        />
                      ))}
                    </div>
                  </div>

                  <Quote
                    aria-hidden="true"
                    className="mb-2 h-5 w-5"
                    style={{ color: 'var(--ds-accent-text)' }}
                  />

                  <p
                    className="text-sm leading-7"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    {item[language].text}
                  </p>

                  <div
                    className="mt-5 grid grid-cols-3 gap-2 border-t pt-4"
                    style={{ borderColor: 'var(--ds-border)' }}
                  >
                    {item[language].metrics.map(([label, value]) => (
                      <div key={label} className="min-w-0 text-center">
                        <p
                          className="text-base font-bold sm:text-lg"
                          style={{ color: 'var(--ds-accent-text)' }}
                        >
                          {value}
                        </p>

                        <p
                          className="mt-1 text-[10px] leading-4 sm:text-xs"
                          style={{ color: 'var(--ds-text-3)' }}
                        >
                          {label}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </StickyPanel>

          <StickyPanel
            active={activePanel === 'feedback'}
            onEnter={() => setActivePanel('feedback')}
            onLeave={() => setActivePanel(null)}
          >
            <PanelHeading
              icon={<MessageSquare aria-hidden="true" />}
              title={t.feedback}
              subtitle={t.feedbackSub}
            />

            <div className="space-y-4">
              <article className="lp-card p-5 sm:p-6" style={cardStyle}>
                <div className="flex items-center justify-between gap-3">
                  <p
                    className="text-xs"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    {t.overview}
                  </p>

                  <span
                    className="rounded-full px-2.5 py-1 text-[10px]"
                    style={{
                      background: 'var(--ds-accent-muted)',
                      color: 'var(--ds-accent-text)',
                    }}
                  >
                    {t.sample}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div
                    className="rounded-xl p-4"
                    style={{ background: 'var(--ds-elevated)' }}
                  >
                    <MessageSquare
                      aria-hidden="true"
                      className="mb-2 h-4 w-4"
                      style={{ color: 'var(--ds-accent-text)' }}
                    />

                    <p
                      className="text-xs"
                      style={{ color: 'var(--ds-text-3)' }}
                    >
                      {t.total}
                    </p>

                    <p
                      className="mt-1 text-2xl font-bold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      1,284
                    </p>
                  </div>

                  <div
                    className="rounded-xl p-4"
                    style={{ background: 'var(--ds-elevated)' }}
                  >
                    <Star
                      aria-hidden="true"
                      className="mb-2 h-4 w-4"
                      style={{ color: 'var(--ds-accent-text)' }}
                    />

                    <p
                      className="text-xs"
                      style={{ color: 'var(--ds-text-3)' }}
                    >
                      {t.average}
                    </p>

                    <p
                      className="mt-1 text-2xl font-bold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      4.6/5
                    </p>
                  </div>
                </div>

                <div
                  className="mt-4 rounded-xl p-4"
                  style={{ background: 'var(--ds-elevated)' }}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p
                      className="text-xs font-semibold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      {t.distribution}
                    </p>

                    <BarChart3
                      aria-hidden="true"
                      className="h-4 w-4"
                      style={{ color: 'var(--ds-accent-text)' }}
                    />
                  </div>

                  {[82, 64, 35, 17, 8].map((width, i) => (
                    <div
                      key={i}
                      className="mb-2 flex items-center gap-3 last:mb-0"
                    >
                      <span
                        className="w-3 text-xs"
                        style={{ color: 'var(--ds-text-2)' }}
                      >
                        {5 - i}
                      </span>

                      <div
                        className="h-2 flex-1 overflow-hidden rounded-full"
                        style={{ background: 'var(--ds-border)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${width}%`,
                            background: 'var(--ds-accent)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="lp-card p-5 sm:p-6" style={cardStyle}>
                <div className="mb-4 flex items-center gap-2">
                  <TrendingUp
                    aria-hidden="true"
                    className="h-4 w-4"
                    style={{ color: 'var(--ds-accent-text)' }}
                  />

                  <h3
                    className="text-sm font-bold"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    {t.recent}
                  </h3>
                </div>

                <div className="space-y-3">
                  {feedbackItems.map((item) => (
                    <div
                      key={item.branch}
                      className="rounded-xl p-4"
                      style={{
                        background: 'var(--ds-elevated)',
                        border: '1px solid var(--ds-border)',
                      }}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p
                          className="text-xs font-semibold"
                          style={{ color: 'var(--ds-text)' }}
                        >
                          {item.branch}
                        </p>

                        <div
                          className="flex gap-0.5"
                          role="img"
                          aria-label={`${item.rating} out of 5 stars`}
                        >
                          {Array.from({ length: item.rating }, (_, i) => (
                            <Star
                              key={i}
                              aria-hidden="true"
                              className="h-3 w-3 fill-yellow-400 text-yellow-400"
                            />
                          ))}
                        </div>
                      </div>

                      <p
                        className="text-xs leading-6"
                        style={{ color: 'var(--ds-text-2)' }}
                      >
                        {item.text}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <span
                          className="rounded-full px-2.5 py-1 text-[10px] font-medium"
                          style={{
                            color:
                              item.rating >= 4
                                ? 'var(--ds-green-text)'
                                : 'var(--ds-orange-text)',
                            background:
                              item.rating >= 4
                                ? 'var(--ds-green-muted)'
                                : 'var(--ds-orange-muted)',
                          }}
                        >
                          {item.rating >= 4 ? t.positive : t.attention}
                        </span>

                        <span
                          className="flex items-center gap-1 text-[10px]"
                          style={{ color: 'var(--ds-text-3)' }}
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            className="h-3 w-3"
                          />
                          {t.recorded}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <div className="grid grid-cols-2 gap-3">
                <div className="lp-card p-4" style={cardStyle}>
                  <TrendingUp
                    aria-hidden="true"
                    className="mb-3 h-5 w-5"
                    style={{ color: 'var(--ds-accent-text)' }}
                  />

                  <p
                    className="text-sm font-semibold"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    {language === 'bn' ? 'সহজ বিশ্লেষণ' : 'Clear insights'}
                  </p>

                  <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    {language === 'bn'
                      ? 'মতামতের প্রবণতা বুঝুন'
                      : 'Understand feedback trends'}
                  </p>
                </div>

                <div className="lp-card p-4" style={cardStyle}>
                  <Languages
                    aria-hidden="true"
                    className="mb-3 h-5 w-5"
                    style={{ color: 'var(--ds-accent-text)' }}
                  />

                  <p
                    className="text-sm font-semibold"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    {language === 'bn' ? 'দুই ভাষায়' : 'Bilingual'}
                  </p>

                  <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    {language === 'bn'
                      ? 'বাংলা ও ইংরেজি'
                      : 'English and Bengali'}
                  </p>
                </div>
              </div>
            </div>
          </StickyPanel>
        </div>
      </div>

      <style jsx global>{`
        .testimonial-panel-scroll {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .testimonial-panel-scroll::-webkit-scrollbar {
          display: none;
          width: 0;
          height: 0;
        }
      `}</style>
    </section>
  );
}

function PanelHeading({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div
        className="flex h-9 w-9 items-center justify-center rounded-lg"
        style={{
          background: 'var(--ds-accent-muted)',
          color: 'var(--ds-accent-text)',
        }}
      >
        {icon}
      </div>

      <div>
        <h3
          className="text-lg font-bold"
          style={{ color: 'var(--ds-text)' }}
        >
          {title}
        </h3>

        <p
          className="text-xs"
          style={{ color: 'var(--ds-text-3)' }}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );
}
