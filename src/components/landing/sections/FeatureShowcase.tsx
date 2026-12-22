
'use client';

import {
  ArrowRight,
  ArrowDown,
  QrCode,
  Star,
  Check,
  Globe2,
} from 'lucide-react';

function StepLabel({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#AFAFAF] bg-white font-mono text-[10px] font-medium text-[#111111]">
        {number}
      </span>
      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.13em] text-[#333333]">
        {label}
      </span>
    </div>
  );
}

function PanelHeading({
  label,
  title,
}: {
  label: string;
  title: string;
}) {
  return (
    <div className="border-b border-[#AFAFAF] pb-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#333333]">
        {label}
      </p>
      <h3 className="mt-1.5 text-base font-semibold tracking-tight text-[#111111] sm:text-lg">
        {title}
      </h3>
    </div>
  );
}

function RatingStars({ rating = 3 }: { rating?: number }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={16}
          strokeWidth={1.6}
          fill={index < rating ? '#333333' : 'none'}
          className={index < rating ? 'text-[#333333]' : 'text-[#AFAFAF]'}
        />
      ))}
    </div>
  );
}

function FeedbackForm({
  language,
  table,
  title,
  comment,
  buttonLabel,
  active,
}: {
  language: 'EN' | 'বাংলা';
  table: string;
  title: string;
  comment: string;
  buttonLabel: string;
  active: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-md border border-[#AFAFAF] bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1">
          <span
            className={`rounded border px-2.5 py-1 text-[10px] font-medium ${
              active
                ? 'border-[#AFAFAF] bg-[#E8E8E8] text-[#111111]'
                : 'border-transparent bg-[#F2F2F2] text-[#333333]'
            }`}
          >
            EN
          </span>
          <span
            className={`rounded border px-2.5 py-1 text-[10px] font-medium ${
              !active
                ? 'border-[#AFAFAF] bg-[#E8E8E8] text-[#111111]'
                : 'border-transparent bg-[#F2F2F2] text-[#333333]'
            }`}
          >
            বাংলা
          </span>
        </div>

        <span className="text-[10px] text-[#333333]">{table}</span>
      </div>

      <h4
        className={`mt-4 min-h-[40px] text-sm font-semibold text-[#111111] ${
          language === 'বাংলা' ? 'leading-6' : 'leading-5'
        }`}
      >
        {title}
      </h4>

      <div className="mt-2 flex items-center justify-between gap-2">
        <RatingStars rating={3} />
        <span className="shrink-0 text-[10px] tabular-nums text-[#333333]">
          {language === 'EN' ? '3 / 5' : '৩ / ৫'}
        </span>
      </div>

      <div className="mt-3 min-h-[88px] rounded border border-[#AFAFAF] bg-[#F2F2F2] p-2.5">
        <p className="text-[9px] text-[#333333]">
          {language === 'EN' ? 'Comment (optional)' : 'মন্তব্য (ঐচ্ছিক)'}
        </p>
        <p
          className={`mt-1.5 text-[10px] leading-[1.7] text-[#111111] ${
            language === 'বাংলা' ? 'leading-6' : ''
          }`}
        >
          {comment}
        </p>
      </div>

      <div className="mt-3 flex min-h-[34px] items-center justify-center rounded bg-[#53A548] px-2 text-center text-[10px] font-semibold text-white">
        {buttonLabel}
      </div>
    </div>
  );
}

function TablePanel() {
  return (
    <article className="h-full min-w-0 rounded-md border border-[#AFAFAF] bg-[#F2F2F2] p-4 sm:p-5">
      <StepLabel number="01" label="Guest experience" />

      <PanelHeading
        label="SCAN & CONNECT"
        title="Start at the table"
      />

      <div className="flex flex-col items-center pt-5">
        <div className="flex h-[116px] w-[116px] items-center justify-center rounded-lg border border-[#AFAFAF] bg-white shadow-[0_2px_8px_rgba(25,20,35,0.035)]">
          <div className="flex h-[82px] w-[82px] items-center justify-center rounded border border-dashed border-[#AFAFAF] bg-[#F2F2F2]">
            <QrCode
              size={52}
              strokeWidth={1.45}
              className="text-[#111111]"
            />
          </div>
        </div>

        <div className="mt-4 text-center">
          <h4 className="text-sm font-semibold text-[#111111]">
            Gulshan Branch
          </h4>
          <p className="mt-1 text-[11px] text-[#333333]">
            Table 07 · Guest feedback
          </p>
        </div>

        <div className="mt-5 flex w-full items-center justify-center gap-2 rounded bg-[#53A548] px-3 py-3 text-center text-[11px] font-semibold text-white">
          Guest feedback form
          <ArrowRight size={13} />
        </div>

        <div className="mt-4 flex items-center gap-2 text-[10px] text-[#333333]">
          <Globe2 size={13} strokeWidth={1.6} />
          English and Bengali
        </div>
      </div>
    </article>
  );
}

function RatingPanel() {
  return (
    <article className="h-full min-w-0 rounded-md border border-[#AFAFAF] bg-[#F2F2F2] p-4 sm:p-5">
      <StepLabel number="02" label="Guest feedback" />

      <PanelHeading
        label="RATE & RESPOND"
        title="Feedback in the guest's language"
      />

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FeedbackForm
          language="EN"
          table="Table 07"
          title="How was your visit?"
          comment="The food was good, but the waiting time was longer than expected."
          buttonLabel="Submit feedback"
          active
        />

        <FeedbackForm
          language="বাংলা"
          table="টেবিল ০৭"
          title="আপনার অভিজ্ঞতা কেমন ছিল?"
          comment="খাবার ভালো ছিল, তবে অপেক্ষার সময় প্রত্যাশার চেয়ে বেশি ছিল।"
          buttonLabel="মতামত পাঠান"
          active={false}
        />
      </div>

      <div className="mt-3 flex items-center gap-2 rounded border border-[#AFAFAF] bg-white px-3 py-2.5">
        <Globe2 size={14} className="shrink-0 text-[#333333]" />
        <p className="text-[10px] leading-4 text-[#333333]">
          Guests can share their experience in English or Bengali.
        </p>
      </div>
    </article>
  );
}

function DashboardPanel() {
  return (
    <article className="h-full min-w-0 rounded-md border border-[#AFAFAF] bg-[#F2F2F2] p-4 sm:p-5">
      <StepLabel number="03" label="Restaurant dashboard" />

      <PanelHeading
        label="REVIEW & RESPOND"
        title="Every response, in one place"
      />

      <div className="mt-5 rounded-md border border-[#AFAFAF] bg-white p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded border border-[#AFAFAF] bg-[#F2F2F2] px-2 py-1 text-[10px] font-medium text-[#111111]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#53A548]" />
            New feedback
          </span>
          <span className="text-[10px] text-[#333333]">
            Just received
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold text-[#111111]">
              Gulshan Branch
            </h4>
            <p className="mt-1 text-[10px] text-[#333333]">
              Table 07 · Guest feedback
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 rounded border border-[#AFAFAF] bg-[#F2F2F2] px-2 py-1.5">
            <Star
              size={13}
              fill="#333333"
              className="text-[#333333]"
            />
            <span className="text-xs font-semibold tabular-nums text-[#111111]">
              3 / 5
            </span>
          </div>
        </div>

        <div className="my-4 border-t border-[#AFAFAF]" />

        <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#333333]">
          Guest comment
        </p>

        <blockquote className="mt-2 text-xs leading-[1.8] text-[#111111]">
          “The food was good, but the waiting time was longer than expected.”
        </blockquote>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#AFAFAF] pt-3">
          <span className="rounded bg-[#E8E8E8] px-2 py-1 text-[10px] font-medium text-[#333333]">
            Needs attention
          </span>
          <span className="flex items-center gap-1 text-[10px] text-[#333333]">
            <Check size={12} />
            Recorded
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded border border-[#AFAFAF] bg-white p-2.5">
          <p className="text-[10px] text-[#333333]">Branch</p>
          <p className="mt-1 text-xs font-semibold text-[#111111]">
            Gulshan
          </p>
        </div>
        <div className="rounded border border-[#AFAFAF] bg-white p-2.5">
          <p className="text-[10px] text-[#333333]">Table</p>
          <p className="mt-1 text-xs font-semibold text-[#111111]">
            07
          </p>
        </div>
      </div>
    </article>
  );
}

function Connector() {
  return (
    <div
      aria-hidden="true"
      className="flex h-7 items-center justify-center text-[#A19EAA] lg:h-auto"
    >
      <ArrowDown size={17} strokeWidth={1.5} className="lg:hidden" />
      <ArrowRight size={16} strokeWidth={1.5} className="hidden lg:block" />
    </div>
  );
}



export function FeatureShowcase() {
  return (
    <section
      id="features"
      className="relative overflow-hidden border-b border-[#AFAFAF] bg-[#F2F2F2] py-16 sm:py-20"
    >
      

      <div className="relative z-[1] mx-auto max-w-[1360px] px-5 sm:px-8">
        <header className="mb-9 max-w-4xl">
          <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#333333]">
            Guest feedback
          </p>

          <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.04em] text-[#111111] sm:text-4xl lg:text-[2.75rem]">
            Follow every guest response, <span className='text-[#53A548]'>from table to dashboard.</span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#333333] sm:text-base">
            Guests share their experience. Use those insights to improve service and make better decisions for your restaurant.
          </p>
        </header>

        <div className="grid items-stretch gap-2 lg:grid-cols-[0.78fr_1.8fr_1.08fr] lg:gap-3">
          <TablePanel />

          <div className="flex items-center justify-center lg:hidden">
            <Connector />
          </div>

          <div className="relative min-w-0">
            <RatingPanel />
            <div className="absolute -right-[19px] top-1/2 z-10 hidden -translate-y-1/2 lg:flex">
              <Connector />
            </div>
          </div>

          <div className="flex items-center justify-center lg:hidden">
            <Connector />
          </div>

          <DashboardPanel />
        </div>
      </div>
    </section>
  );
}
