import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from './skeleton';

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: React.ReactNode;
  iconColor?: string;
  iconBg?: string;
  trend?: { direction: 'up' | 'down'; value: string };
  loading?: boolean;
  className?: string;
  href?: string;
}

export function MetricCard({
  label,
  value,
  sub,
  icon,
  iconColor,
  iconBg,
  trend,
  loading,
  className,
  href,
}: MetricCardProps) {
  const content = (
    <div
      className={cn(
        'group relative isolate min-w-0 overflow-hidden rounded-xl p-4 transition-all duration-300 sm:p-5',
        href &&
          'cursor-pointer hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent-bright)]',
        className
      )}
      style={{
        background:
          'linear-gradient(145deg, var(--ds-elevated) 0%, var(--ds-surface) 72%)',
        border: '1px solid var(--ds-border-2)',
        boxShadow: '0 4px 18px rgba(0,0,0,0.18)',
      }}
    >
      {/* Accent decoration */}
      <div
        className="absolute inset-x-0 top-0 h-[2px] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `linear-gradient(90deg, ${iconColor ?? 'var(--ds-accent-bright)'}, transparent 85%)`,
        }}
      />

      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-[0.055] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.12]"
        style={{ background: iconColor ?? 'var(--ds-accent-bright)' }}
      />

      <div className="relative flex items-center justify-between gap-3">
        <p
          className="min-w-0 text-xs font-semibold tracking-wide sm:text-[13px]"
          style={{ color: 'var(--ds-text-2)' }}
        >
          {label}
        </p>

        {icon && (
          <div
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
            style={{
              background: iconBg ?? 'var(--ds-accent-muted)',
              color: iconColor ?? 'var(--ds-accent-text)',
              boxShadow: `inset 0 0 0 1px ${iconColor ?? 'var(--ds-accent-bright)'}20`,
            }}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="relative mt-5 min-w-0">
        {loading ? (
          <Skeleton className="h-9 w-24 rounded-md" />
        ) : (
          <p
            className="truncate text-[2rem] font-bold leading-none tracking-tight tabular-nums sm:text-4xl"
            style={{ color: 'var(--ds-text)' }}
          >
            {value}
          </p>
        )}

        {(sub || trend) && !loading && (
          <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            {trend && (
              <span
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-bold"
                style={{
                  color:
                    trend.direction === 'up'
                      ? 'var(--ds-green-text)'
                      : 'var(--ds-red-text)',
                  background:
                    trend.direction === 'up'
                      ? 'rgba(34,197,94,0.09)'
                      : 'rgba(239,68,68,0.09)',
                }}
              >
                <span aria-hidden="true">
                  {trend.direction === 'up' ? '↑' : '↓'}
                </span>
                {trend.value}
              </span>
            )}

            {sub && (
              <span
                className="min-w-0 text-[11px] leading-4 sm:text-xs"
                style={{
                  color: 'var(--ds-text-3)',
                }}
              >
                {sub}
              </span>
            )}
          </div>
        )}
      </div>

      {href && (
        <div
          className="relative mt-4 flex items-center justify-between border-t pt-3"
          style={{ borderColor: 'var(--ds-border)' }}
        >
          <span
            className="text-[10px] font-semibold tracking-wide transition-colors sm:text-[11px]"
            style={{ color: 'var(--ds-text-3)' }}
          >
            VIEW DETAILS
          </span>

          <ArrowUpRight
            className="h-4 w-4 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            style={{ color: iconColor ?? 'var(--ds-accent-text)' }}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block min-w-0 rounded-xl focus-visible:outline-none"
      >
        {content}
      </Link>
    );
  }

  return content;
}
