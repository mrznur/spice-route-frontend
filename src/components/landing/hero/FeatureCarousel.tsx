'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  GitBranch,
  Star,
  TrendingUp,
} from 'lucide-react';

import {
  branches,
  chartBars,
  features,
  feedbackRows,
  insightRows,
} from './hero-data';

function PreviewContent({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#AFAFAF] bg-[#F1F1F1] sm:h-14 sm:w-14 sm:rounded-xl">
          <GitBranch size={25} strokeWidth={1.3} className="text-[#111111] sm:hidden" />
          <GitBranch size={32} strokeWidth={1.3} className="hidden text-[#111111] sm:block" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-semibold text-[#111111] sm:text-[10px]">
            Table QR feedback
          </p>
          <p className="mt-0.5 text-[8px] text-[#92909D] sm:mt-1 sm:text-[9px]">
            Scan · Rate · Share
          </p>
          <div className="mt-1.5 h-1 w-full rounded-full bg-[#EEEEF0] sm:mt-2 sm:h-1.5" />
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="space-y-1.5 sm:space-y-2.5">
        {feedbackRows.map(([label, status, rating]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-2 rounded-lg bg-[#F8F8F9] px-2.5 py-1.5 sm:px-3 sm:py-2.5"
          >
            <div className="min-w-0">
              <p className="text-[8px] font-semibold text-[#111111] sm:text-[9px]">
                {label}
              </p>
              <p className="mt-0.5 text-[7px] text-[#63845E] sm:text-[8px]">
                {status}
              </p>
            </div>

            <span className="shrink-0 text-[9px] font-semibold text-[#111111] sm:text-[10px]">
              {rating} / 5
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (index === 2) {
    return (
      <>
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          <div className="min-w-0 rounded-lg bg-[#F8F8F9] p-2 sm:p-3">
            <p className="text-[7px] text-[#92909D] sm:text-[8px]">
              Feedback activity
            </p>
            <p className="mt-0.5 text-base font-semibold text-[#111111] sm:mt-1 sm:text-xl">
              128
            </p>
            <p className="mt-0.5 text-[7px] text-[#63845E] sm:mt-1 sm:text-[8px]">
              <TrendingUp size={9} className="mr-1 inline" />
              Feedback received
            </p>
          </div>

          <div className="min-w-0 rounded-lg bg-[#F8F8F9] p-2 sm:p-3">
            <p className="text-[7px] text-[#92909D] sm:text-[8px]">
              Average rating
            </p>
            <p className="mt-0.5 text-base font-semibold text-[#111111] sm:mt-1 sm:text-xl">
              4.8
            </p>
            <div className="mt-1 flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={8}
                  fill="#D49B43"
                  stroke="#D49B43"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-1.5 flex h-6 items-end gap-1 rounded-lg bg-[#F8F8F9] px-2 pt-1 sm:mt-3 sm:h-9 sm:gap-1.5 sm:px-3 sm:pt-2">
          {chartBars.map((height, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm bg-[#B7B3C2]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </>
    );
  }

  if (index === 3) {
    return (
      <div className="space-y-1 sm:space-y-2">
        {insightRows.map(([label, detail]) => (
          <div
            key={label}
            className="flex gap-1.5 rounded-lg bg-[#F8F8F9] p-1.5 sm:gap-2.5 sm:p-2.5"
          >
            <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B8798] sm:h-2 sm:w-2" />
            <div className="min-w-0">
              <p className="text-[8px] font-semibold text-[#111111] sm:text-[9px]">
                {label}
              </p>
              <p className="mt-0.5 text-[7px] leading-3 text-[#333333] sm:text-[8px] sm:leading-4">
                {detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-1 sm:space-y-2">
      {branches.map(([branch, detail]) => (
        <div
          key={branch}
          className="flex min-w-0 items-center gap-1.5 rounded-lg bg-[#F8F8F9] px-2 py-1 sm:gap-2.5 sm:px-3 sm:py-2"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-[#555164] sm:h-7 sm:w-7">
            <GitBranch size={12} />
          </span>

          <div className="min-w-0">
            <p className="text-[8px] font-semibold text-[#111111] sm:text-[9px]">
              {branch}
            </p>
            <p className="mt-0.5 text-[7px] text-[#92909D] sm:text-[8px]">
              {detail}
            </p>
          </div>

          <Check size={12} className="ml-auto shrink-0 text-[#63845E]" />
        </div>
      ))}
    </div>
  );
}

function FeaturePreview({
  index,
  visible,
}: {
  index: number;
  visible: boolean;
}) {
  const feature = features[index];
  const Icon = feature.icon;

  return (
    <div
      className="w-full min-w-0 max-w-[300px] overflow-hidden rounded-xl border border-[#AFAFAF] bg-white p-2.5 shadow-[0_12px_30px_rgba(35,32,48,0.07)] sm:max-w-[390px] sm:rounded-2xl sm:p-6"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 300ms ease-in-out',
      }}
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-[7px] font-semibold tracking-[0.1em] text-[#92909D] sm:text-[9px] sm:tracking-[0.13em]">
          {feature.eyebrow}
        </span>

        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F1F1F1] text-[#111111] sm:h-8 sm:w-8">
          <Icon size={14} strokeWidth={1.7} />
        </span>
      </div>

      <h3 className="mt-2 text-[14px] font-semibold leading-tight tracking-[-0.035em] text-[#111111] sm:mt-5 sm:text-[22px]">
        {feature.title}
      </h3>

      <p className="mt-1 max-w-[280px] text-[9px] leading-4 text-[#333333] sm:mt-2 sm:max-w-[320px] sm:text-[12px] sm:leading-6">
        {feature.description}
      </p>

      <div className="mt-2 border-t border-[#EEEEF0] pt-2 sm:mt-5 sm:pt-4">
        <PreviewContent index={index} />
      </div>

      <p className="mt-1.5 hidden text-[8px] text-[#A09EAA] sm:mt-4 sm:block">
        Product interface illustration
      </p>
    </div>
  );
}

export function FeatureCarousel() {
  const [activeFeature, setActiveFeature] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let transitionTimeout: number | undefined;

    const interval = window.setInterval(() => {
      setVisible(false);

      transitionTimeout = window.setTimeout(() => {
        setActiveFeature((current) => (current + 1) % features.length);
        setVisible(true);
      }, 300);
    }, 5000);

    return () => {
      window.clearInterval(interval);
      if (transitionTimeout) window.clearTimeout(transitionTimeout);
    };
  }, []);

  return (
    <FeaturePreview index={activeFeature} visible={visible} />
  );
}
