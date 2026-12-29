import { Star } from 'lucide-react';
import type { FeedbackStatsResponse } from '@/types';

export function StatCard({
  label,
  value,
  description,
  icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div
      className="rounded-lg p-4 min-w-0"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
          {label}
        </p>
        <div
          className="flex h-8 w-8 items-center justify-center rounded-md"
          style={{
            background: 'var(--ds-elevated)',
            color: 'var(--ds-text-2)',
          }}
        >
          {icon}
        </div>
      </div>

      <p
        className="mt-3 text-2xl font-semibold tracking-tight tabular-nums"
        style={{ color: 'var(--ds-text)' }}
      >
        {value}
      </p>

      <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-3)' }}>
        {description}
      </p>
    </div>
  );
}

export function RatingDistribution({
  stats,
}: {
  stats: FeedbackStatsResponse;
}) {
  const rows = [
    { rating: 5, count: stats.fiveStar },
    { rating: 4, count: stats.fourStar },
    { rating: 3, count: stats.threeStar },
    { rating: 2, count: stats.twoStar },
    { rating: 1, count: stats.oneStar },
  ];

  return (
    <div
      className="rounded-lg p-4"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div className="mb-4">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
          Rating distribution
        </h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-3)' }}>
          Breakdown of customer ratings
        </p>
      </div>

      <div className="space-y-3">
        {rows.map((row) => {
          const percentage =
            stats.totalFeedback > 0
              ? (row.count / stats.totalFeedback) * 100
              : 0;

          return (
            <div key={row.rating} className="flex items-center gap-3">
              <div
                className="flex w-12 flex-shrink-0 items-center gap-1 text-xs"
                style={{ color: 'var(--ds-text-2)' }}
              >
                <span className="tabular-nums">{row.rating}</span>
                <Star
                  className="h-3 w-3"
                  style={{
                    color: 'var(--ds-accent-text)',
                    fill: 'transparent',
                    strokeWidth: 1.8,
                  }}
                />
              </div>

              <div
                className="h-2 flex-1 overflow-hidden rounded-full"
                style={{ background: 'var(--ds-elevated)' }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${percentage}%`,
                    background:
                      row.rating >= 4
                        ? 'var(--ds-green-text)'
                        : row.rating === 3
                          ? 'var(--ds-amber-text)'
                          : 'var(--ds-red-text)',
                  }}
                />
              </div>

              <div
                className="w-20 flex-shrink-0 text-right text-xs tabular-nums"
                style={{ color: 'var(--ds-text-3)' }}
              >
                {row.count.toLocaleString()} ({percentage.toFixed(1)}%)
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
